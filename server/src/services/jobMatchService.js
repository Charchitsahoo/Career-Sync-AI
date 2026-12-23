import Job from '../models/Job.js';
import JobMatch from '../models/JobMatch.js';
import SavedJob from '../models/SavedJob.js';
import { buildJobMatchPrompt } from '../prompts/jobMatchPrompt.js';
import { jobMatchSchema } from '../schemas/jobMatchSchema.js';
import hashText from '../utils/hashText.js';
import { generateJson } from './geminiService.js';
import { buildQuickMatch, buildReviewedMatch, createSkillChecker } from './jobScoring.js';
import { findJob, toPublicJob } from './jobService.js';
import { getResumeWithText, listResumes } from './resumeService.js';

const PAGE_SIZE = 10;
// Match sorting scores jobs in memory, so it covers the newest jobs only.
const MAX_RANKED_JOBS = 2000;
const NEWEST_FIRST = { createdAt: -1, _id: -1 };

// The chosen resume, or the latest one. Null if the user has none.
async function loadResume(userId, resumeId) {
  const id = resumeId ?? (await listResumes(userId))[0]?.id;
  if (!id) return null;

  const resume = await getResumeWithText(userId, id);
  return { ...resume, hash: hashText(resume.text), hasSkill: createSkillChecker(resume.text) };
}

const contains = (text) => ({
  $regex: text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
  $options: 'i',
});

async function buildFilter(user, query) {
  const filter = {};

  if (query.saved) {
    // Saved jobs stay visible after they close.
    const saved = await SavedJob.find({ user: user.id }).select('job');
    filter._id = { $in: saved.map(({ job }) => job) };
  } else if (!(query.closed && user.isAdmin)) {
    filter.isOpen = true;
  }

  if (query.search) {
    const search = contains(query.search);
    filter.$or = [{ title: search }, { company: search }, { location: search }];
  }
  if (query.location) filter.location = contains(query.location);
  if (query.level) filter.experienceLevel = query.level;
  if (query.type) filter.employmentType = query.type;
  return filter;
}

// Saved reviews that still apply to this resume text and these jobs.
async function loadReviews(userId, resume, jobs) {
  const reviews = await JobMatch.find({
    user: userId,
    resume: resume.id,
    resumeHash: resume.hash,
    job: { $in: jobs.map((job) => job._id) },
  }).select('job jobHash result');

  const byJob = new Map(reviews.map((review) => [String(review.job), review]));
  return (job) => {
    const review = byJob.get(job.id);
    return review?.jobHash === job.contentHash ? review.result : null;
  };
}

async function addMatches(userId, resume, jobs) {
  if (!resume) return jobs.map((job) => ({ job, match: null }));

  const getReview = await loadReviews(userId, resume, jobs);
  return jobs.map((job) => ({
    job,
    match: getReview(job) ?? buildQuickMatch(job.requiredSkills, resume.hasSkill),
  }));
}

// A page past the end becomes the last page, such as after deleting its last job.
function getPageInfo(total, requestedPage) {
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(requestedPage, totalPages);
  return { total, totalPages, page, skip: (page - 1) * PAGE_SIZE };
}

async function findRankedPage(userId, resume, filter, requestedPage) {
  // Only what scoring needs, then the full details for one page.
  const candidates = await Job.find(filter)
    .sort(NEWEST_FIRST)
    .limit(MAX_RANKED_JOBS)
    .select('requiredSkills contentHash');

  const ranked = await addMatches(userId, resume, candidates);
  ranked.sort((a, b) => b.match.score - a.match.score); // stable: ties stay newest first
  const { skip, ...pageInfo } = getPageInfo(ranked.length, requestedPage);
  const page = ranked.slice(skip, skip + PAGE_SIZE);

  const details = await Job.find({ _id: { $in: page.map(({ job }) => job._id) } });
  const byId = new Map(details.map((job) => [job.id, job]));
  return {
    ...pageInfo,
    items: page
      .filter(({ job }) => byId.has(job.id))
      .map(({ job, match }) => ({ job: byId.get(job.id), match })),
  };
}

async function findNewestPage(userId, resume, filter, requestedPage) {
  const { skip, ...pageInfo } = getPageInfo(await Job.countDocuments(filter), requestedPage);
  const jobs = await Job.find(filter).sort(NEWEST_FIRST).skip(skip).limit(PAGE_SIZE);
  return { ...pageInfo, items: await addMatches(userId, resume, jobs) };
}

// Cards need the headline numbers, not the whole description or review.
function toCard({ job, match }, savedIds) {
  const { description, ...card } = toPublicJob(job);
  return {
    ...card,
    isSaved: savedIds.has(job.id),
    match: match && {
      type: match.type,
      score: match.score,
      matchingSkills: match.matchingSkills,
      missingSkills: match.missingSkills,
    },
  };
}

export async function listJobs(user, query) {
  const [resume, filter] = await Promise.all([
    loadResume(user.id, query.resumeId),
    buildFilter(user, query),
  ]);
  const findPage = resume && query.sort === 'match' ? findRankedPage : findNewestPage;
  const { items, ...pageInfo } = await findPage(user.id, resume, filter, query.page);

  const saved = await SavedJob.find({
    user: user.id,
    job: { $in: items.map(({ job }) => job._id) },
  }).select('job');
  const savedIds = new Set(saved.map(({ job }) => String(job)));

  return {
    jobs: items.map((item) => toCard(item, savedIds)),
    ...pageInfo,
    resume: resume && { id: resume.id, originalName: resume.originalName },
  };
}

export async function getJobWithMatch(userId, jobId, resumeId) {
  const [job, resume] = await Promise.all([findJob(jobId), loadResume(userId, resumeId)]);
  const [[{ match }], saved] = await Promise.all([
    addMatches(userId, resume, [job]),
    SavedJob.exists({ user: userId, job: jobId }),
  ]);

  return {
    job: { ...toPublicJob(job), isSaved: Boolean(saved) },
    match,
    resume: resume && { id: resume.id, originalName: resume.originalName },
  };
}

async function runReview(userId, resume, job) {
  const quickMatch = buildQuickMatch(job.requiredSkills, resume.hasSkill);
  const { data, model } = await generateJson({
    ...buildJobMatchPrompt({
      job,
      skillsToCheck: quickMatch.missingSkills,
      resumeText: resume.text,
    }),
    schema: jobMatchSchema,
  });
  const result = buildReviewedMatch(quickMatch, data, job.requiredSkills, resume.text);

  // Gemini can take a while. Do not save if either one was deleted meanwhile.
  await Promise.all([getResumeWithText(userId, resume.id), findJob(job.id)]);

  // Replaces an older review of the same resume and job.
  await JobMatch.findOneAndUpdate(
    { resume: resume.id, job: job.id },
    {
      $set: {
        user: userId,
        resumeHash: resume.hash,
        jobHash: job.contentHash,
        aiModel: model,
        result,
      },
    },
    { upsert: true, runValidators: true },
  );
  return result;
}

// Requests in progress, so a double click shares one Gemini call.
const inProgress = new Map();

// Calls Gemini only if there is no current review of this resume and job.
export async function reviewMatch(userId, jobId, resumeId) {
  const [job, resume] = await Promise.all([findJob(jobId), loadResume(userId, resumeId)]);
  const getReview = await loadReviews(userId, resume, [job]);
  const saved = getReview(job);
  if (saved) return { match: saved, created: false };

  const key = [resume.id, resume.hash, job.id, job.contentHash].join(':');
  if (!inProgress.has(key)) {
    const task = runReview(userId, resume, job).finally(() => inProgress.delete(key));
    inProgress.set(key, task);
  }
  return { match: await inProgress.get(key), created: true };
}
