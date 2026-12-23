import mongoose from 'mongoose';
import SkillGap from '../models/SkillGap.js';
import { buildRoadmapPrompt } from '../prompts/roadmapPrompt.js';
import { buildSkillGapPrompt } from '../prompts/skillGapPrompt.js';
import { roadmapReplySchema, skillGapReplySchema } from '../schemas/skillGapSchema.js';
import ApiError from '../utils/ApiError.js';
import hashText from '../utils/hashText.js';
import { recordActivity, undoTaskActivity, unlinkActivity } from './activityService.js';
import { generateJson } from './geminiService.js';
import { createSkillChecker } from './jobScoring.js';
import { findJob } from './jobService.js';
import { getResumeWithText } from './resumeService.js';
import { buildRoadmapSkills } from './roadmapBuilder.js';
import { buildSkillGap, getGaps } from './skillGapScoring.js';

const HISTORY_LIMIT = 50;
const DUPLICATE_KEY = 11000;
// Keeps a plan short enough to finish. The most urgent gaps come first.
const MAX_ROADMAP_SKILLS = 8;
const MAX_SAVE_ATTEMPTS = 5;
const CURRENT_TASKS = 3;

const notFound = () => new ApiError(404, 'Skill gap analysis not found');

// --- What the client sees ---

function getProgress({ skills }) {
  const tasks = skills.flatMap((skill) => skill.tasks);
  const done = tasks.filter(({ isDone }) => isDone).length;
  return {
    done,
    total: tasks.length,
    percentage: tasks.length > 0 ? Math.round((done / tasks.length) * 100) : 0,
  };
}

// Where to pick up: the last skill used, then any started one, then the next.
function getNextTask({ skills, lastSkill }) {
  const open = skills.filter(
    ({ status, tasks }) => status !== 'completed' && tasks.some(({ isDone }) => !isDone),
  );
  const skill =
    open.find(({ id }) => id === String(lastSkill)) ??
    open.find(({ status }) => status === 'in-progress') ??
    open[0];
  if (!skill) return null;

  const task = skill.tasks.find(({ isDone }) => !isDone);
  return { skillId: skill.id, skillName: skill.name, taskId: task.id, title: task.title };
}

const toPublicSkill = (skill) => ({
  id: skill.id,
  name: skill.name,
  stage: skill.stage,
  priority: skill.priority,
  reason: skill.reason,
  startLevel: skill.startLevel,
  currentLevel: skill.currentLevel,
  targetLevel: skill.targetLevel,
  hours: skill.hours,
  resources: skill.resources.map(({ title, provider, url }) => ({ title, provider, url })),
  projectDescription: skill.projectDescription,
  status: skill.status,
  tasks: skill.tasks.map(({ id, title, isDone }) => ({ id, title, isDone })),
});

const toPublicRoadmap = (roadmap) => ({
  createdAt: roadmap.createdAt,
  skills: roadmap.skills.map(toPublicSkill),
  progress: getProgress(roadmap),
  nextTask: getNextTask(roadmap),
});

const toSummary = (gap) => ({
  id: gap.id,
  targetType: gap.targetType,
  targetRole: gap.targetRole,
  company: gap.company,
  experienceLevel: gap.experienceLevel,
  resumeName: gap.resumeName,
  overallScore: gap.result.scores.overall,
  progress: gap.roadmap && getProgress(gap.roadmap),
  nextTask: gap.roadmap && getNextTask(gap.roadmap),
  createdAt: gap.createdAt,
});

const toFull = (gap) => ({
  ...toSummary(gap),
  jobId: gap.job && String(gap.job),
  result: gap.result,
  roadmap: gap.roadmap && toPublicRoadmap(gap.roadmap),
});

// --- Reading and deleting ---

// Someone else's analysis gives the same 404 as a missing one.
function ownedBy(userId, id) {
  if (!mongoose.isObjectIdOrHexString(id)) throw notFound();
  return { _id: id, user: userId };
}

async function findOwned(userId, id) {
  const gap = await SkillGap.findOne(ownedBy(userId, id));
  if (!gap) throw notFound();
  return gap;
}

export async function listSkillGaps(userId) {
  // Latest activity first, so the roadmap in use stays on top.
  const gaps = await SkillGap.find({ user: userId }).sort({ updatedAt: -1 }).limit(HISTORY_LIMIT);
  return gaps.map(toSummary);
}

// For the dashboard: the roadmap in use, or the latest target without one.
export async function getLearningSummary(userId) {
  const gaps = await SkillGap.find({ user: userId })
    .sort({ updatedAt: -1 })
    .limit(HISTORY_LIMIT)
    .select('targetRole company roadmap');
  const gap = gaps.find(({ roadmap }) => roadmap) ?? gaps[0];
  if (!gap) return null;

  const { id, targetRole, company, roadmap } = gap;
  if (!roadmap) return { id, targetRole, company, roadmap: null };

  const countSkills = (status) => roadmap.skills.filter((skill) => skill.status === status).length;
  const next = getNextTask(roadmap);
  const current = roadmap.skills.find((skill) => skill.id === next?.skillId);

  return {
    id,
    targetRole,
    company,
    roadmap: {
      skills: {
        total: roadmap.skills.length,
        completed: countSkills('completed'),
        inProgress: countSkills('in-progress'),
        remaining: countSkills('not-started'),
      },
      progress: getProgress(roadmap),
      currentSkill: current?.name ?? null,
      currentTasks: (current?.tasks ?? [])
        .filter(({ isDone }) => !isDone)
        .slice(0, CURRENT_TASKS)
        .map(({ id: taskId, title }) => ({ id: taskId, title })),
    },
  };
}

export async function getSkillGap(userId, id) {
  return toFull(await findOwned(userId, id));
}

export async function deleteSkillGap(userId, id) {
  const { deletedCount } = await SkillGap.deleteOne(ownedBy(userId, id));
  if (deletedCount === 0) throw notFound();
  await unlinkActivity(id);
}

// --- Calling Gemini ---

// Requests in progress, so a double click shares one Gemini call.
const inProgress = new Map();

function runOnce(key, task) {
  if (!inProgress.has(key)) {
    inProgress.set(
      key,
      task().finally(() => inProgress.delete(key)),
    );
  }
  return inProgress.get(key);
}

async function loadTarget({ jobId, targetRole, experienceLevel }) {
  if (!jobId) {
    return {
      jobId: null,
      type: 'role',
      role: targetRole,
      company: '',
      experienceLevel,
      description: '',
      requiredSkills: [],
      hash: JSON.stringify([targetRole.toLowerCase(), experienceLevel]),
    };
  }
  const job = await findJob(jobId);
  return {
    jobId: job.id,
    type: 'job',
    role: job.title,
    company: job.company,
    experienceLevel: job.experienceLevel,
    description: job.description,
    requiredSkills: job.requiredSkills,
    hash: job.id + job.contentHash,
  };
}

async function runAnalysis(userId, resume, target, contentHash) {
  const { data, model } = await generateJson({
    ...buildSkillGapPrompt({ target, resumeText: resume.text }),
    schema: skillGapReplySchema,
  });
  if (target.type === 'role' && !data.isRealRole) {
    const message = 'This does not look like a job role. Try one such as "Data analyst".';
    throw new ApiError(422, message, { targetRole: message });
  }

  // Gemini can take a while. Do not save for a resume or job deleted meanwhile.
  await getResumeWithText(userId, resume.id);
  if (target.jobId) await findJob(target.jobId);

  try {
    const gap = await SkillGap.create({
      user: userId,
      resume: resume.id,
      resumeName: resume.originalName,
      job: target.jobId,
      targetType: target.type,
      targetRole: target.role,
      company: target.company,
      experienceLevel: target.experienceLevel,
      contentHash,
      aiModel: model,
      result: buildSkillGap(
        data,
        target.requiredSkills,
        resume.text,
        createSkillChecker(resume.text),
      ),
    });
    await recordActivity(userId, 'skill_gap_analyzed', {
      subject: target.role,
      detail: `${gap.result.scores.overall}% compatible`,
      ref: gap.id,
      resume: resume.id,
    });
    return gap;
  } catch (error) {
    if (error.code !== DUPLICATE_KEY) throw error;
    return SkillGap.findOne({ user: userId, resume: resume.id, contentHash });
  }
}

// Calls Gemini only if this resume text and target have no saved analysis.
export async function createSkillGap(userId, { resumeId, ...request }) {
  const [resume, target] = await Promise.all([
    getResumeWithText(userId, resumeId),
    loadTarget(request),
  ]);
  const contentHash = hashText(JSON.stringify([resume.text, target.type, target.hash]));

  const saved = await SkillGap.findOne({ user: userId, resume: resume.id, contentHash });
  if (saved) return { skillGap: toFull(saved), created: false };

  const gap = await runOnce(`${resume.id}:${contentHash}`, () =>
    runAnalysis(userId, resume, target, contentHash),
  );
  return { skillGap: toFull(gap), created: true };
}

async function runRoadmap(userId, gap) {
  const gaps = getGaps(gap.result).slice(0, MAX_ROADMAP_SKILLS);
  if (gaps.length === 0) {
    throw new ApiError(409, 'You already match every skill, so there is nothing to plan.');
  }

  const { data, model } = await generateJson({
    ...buildRoadmapPrompt({
      role: gap.targetRole,
      experienceLevel: gap.experienceLevel,
      knownSkills: gap.result.skills
        .filter(({ status }) => status === 'matched')
        .map(({ skill }) => skill),
      gaps,
    }),
    schema: roadmapReplySchema,
  });

  const skills = buildRoadmapSkills(gaps, data);
  if (skills.length === 0) {
    console.error('Gemini roadmap covered none of the skill gaps');
    throw new ApiError(502, 'The AI returned an unusable response. Nothing was saved. Please try again.');
  }

  // Loaded again because Gemini can take a while. Never replaces progress.
  return changeSkillGap(userId, gap.id, (current) => {
    current.roadmap ??= { aiModel: model, createdAt: new Date(), skills };
  });
}

// A roadmap is created once. Asking again returns the saved one.
export async function createRoadmap(userId, id) {
  const gap = await findOwned(userId, id);
  if (gap.roadmap) return { skillGap: toFull(gap), created: false };

  const updated = await runOnce(`roadmap:${gap.id}`, () => runRoadmap(userId, gap));
  return { skillGap: toFull(updated), created: true };
}

// --- Progress ---

// Applies a change to the latest version. If another request saved first, it
// loads that version and applies the change again.
async function changeSkillGap(userId, id, change) {
  for (let attempt = 1; ; attempt += 1) {
    const gap = await findOwned(userId, id);
    change(gap);
    try {
      return await gap.save();
    } catch (error) {
      const isConflict = error instanceof mongoose.Error.VersionError;
      if (!isConflict || attempt === MAX_SAVE_ATTEMPTS) throw error;
    }
  }
}

function findRoadmap(gap) {
  if (!gap.roadmap) throw new ApiError(404, 'Roadmap not found');
  return gap.roadmap;
}

// Status and tasks always agree: completed means every task is done, and not
// started means none are.
export async function updateSkill(userId, id, skillId, { status, currentLevel }) {
  let changed;

  const gap = await changeSkillGap(userId, id, (current) => {
    const roadmap = findRoadmap(current);
    const skill = roadmap.skills.find((item) => item.id === skillId);
    if (!skill) throw new ApiError(404, 'Skill not found');

    changed = { skill, wasCompleted: skill.status === 'completed' };
    if (currentLevel) skill.currentLevel = currentLevel;
    if (status) {
      skill.status = status;
      if (status !== 'in-progress') {
        for (const task of skill.tasks) task.isDone = status === 'completed';
      }
    }
    roadmap.lastSkill = skill._id;
  });

  const { skill, wasCompleted } = changed;
  if (status === 'completed' && !wasCompleted) {
    await recordActivity(userId, 'learning_skill_completed', {
      subject: skill.name,
      detail: gap.targetRole,
      ref: gap.id,
      resume: gap.resume,
      task: skill.id,
    });
  } else if (status === 'in-progress') {
    await undoTaskActivity(userId, [skill.id]);
  } else if (status === 'not-started') {
    await undoTaskActivity(userId, [skill.id, ...skill.tasks.map((task) => task.id)]);
  }
  return toFull(gap);
}

export async function updateTask(userId, id, taskId, { isDone }) {
  let changed;

  const gap = await changeSkillGap(userId, id, (current) => {
    const roadmap = findRoadmap(current);
    const skill = roadmap.skills.find(({ tasks }) => tasks.some((task) => task.id === taskId));
    if (!skill) throw new ApiError(404, 'Task not found');

    const task = skill.tasks.find((item) => item.id === taskId);
    changed = { title: task.title, skillId: skill.id, wasDone: task.isDone };
    task.isDone = isDone;
    const done = skill.tasks.filter((item) => item.isDone).length;
    if (done === skill.tasks.length) skill.status = 'completed';
    else if (done > 0) skill.status = 'in-progress';
    else if (skill.status === 'completed') skill.status = 'in-progress';
    roadmap.lastSkill = skill._id;
  });

  if (isDone && !changed.wasDone) {
    await recordActivity(userId, 'learning_task_completed', {
      subject: changed.title,
      detail: gap.targetRole,
      ref: gap.id,
      resume: gap.resume,
      task: taskId,
    });
  } else if (!isDone) {
    // The skill is no longer complete either.
    await undoTaskActivity(userId, [taskId, changed.skillId]);
  }
  return toFull(gap);
}
