import { LEVELS, PRIORITIES } from '../models/SkillGap.js';
import getSkillNames from '../utils/skillAliases.js';
import { containsQuote, normalize } from '../utils/textMatch.js';

const IMPORTANCE = { essential: 3, important: 2, helpful: 1 };
// A partial skill counts as half.
const CREDIT = { matched: 1, partial: 0.5, missing: 0 };
const ADVANCED = LEVELS.length - 1;

const ONLY_NAMED = 'Your resume names this skill but does not show how you used it.';
const NOT_SHOWN = 'Your resume does not clearly show this skill.';

// Missing skills rank one step above partial ones of the same importance.
function getPriority({ status, importance }) {
  if (status === 'matched') return null;
  const points = IMPORTANCE[importance] - (status === 'partial' ? 1 : 0);
  return { 3: 'high', 2: 'medium' }[points] ?? 'low';
}

// Weighted share of the skills covered, or null if there are none to count.
function getScore(skills) {
  const total = skills.reduce((sum, { importance }) => sum + IMPORTANCE[importance], 0);
  if (total === 0) return null;
  const earned = skills.reduce(
    (sum, { importance, status }) => sum + IMPORTANCE[importance] * CREDIT[status],
    0,
  );
  return Math.round((earned / total) * 100);
}

// Keeps the levels in line with the status, whatever the AI returned.
function fixLevels({ status, currentLevel, targetLevel }) {
  const target = LEVELS.indexOf(targetLevel);
  if (status === 'missing') return { currentLevel: 'none', targetLevel };

  const current = Math.max(1, LEVELS.indexOf(currentLevel));
  if (status === 'matched') return { currentLevel: LEVELS[current], targetLevel };

  // A gap needs room to grow.
  const start = Math.min(current, ADVANCED - 1);
  return { currentLevel: LEVELS[start], targetLevel: LEVELS[Math.max(target, start + 1)] };
}

// Decides the status from proof, not from the AI's word alone. `isNamed` tells
// whether the resume names the skill, found by rules.
function checkSkill(entry, resumeText, isNamed) {
  const proven = containsQuote(resumeText, entry.evidence);
  const named = isNamed(entry.skill);
  let { status } = entry;

  if (status !== 'missing' && !proven && !named) status = 'missing';
  if (status === 'missing' && named) status = 'partial';

  const wasChanged = status !== entry.status;
  return {
    ...entry,
    ...fixLevels({ ...entry, status }),
    status,
    evidence: status !== 'missing' && proven ? entry.evidence : '',
    // The AI's sentence would contradict a corrected status.
    assessment: wasChanged ? (status === 'partial' ? ONLY_NAMED : NOT_SHOWN) : entry.assessment,
  };
}

const defaultEntry = (skill, isNamed) => ({
  skill,
  type: 'technical',
  importance: 'important',
  status: isNamed(skill) ? 'partial' : 'missing',
  evidence: '',
  currentLevel: 'beginner',
  targetLevel: 'intermediate',
  assessment: isNamed(skill) ? ONLY_NAMED : NOT_SHOWN,
  reason: 'The job listing asks for this skill.',
});

// reply: validated Gemini reply. requiredSkills: from the listing, or empty.
export function buildSkillGap(reply, requiredSkills, resumeText, isNamed) {
  const skills = new Map();
  const keysOf = (skill) => getSkillNames(skill).map(normalize);
  const add = (entry) => {
    const keys = keysOf(entry.skill);
    if (keys.some((key) => skills.has(key))) return;
    const checked = checkSkill(entry, resumeText, isNamed);
    for (const key of keys) skills.set(key, checked);
  };

  // The listing decides its required skills. The AI cannot drop or rename them.
  for (const skill of requiredSkills) {
    const keys = keysOf(skill);
    const found = reply.skills.find((entry) => keys.includes(normalize(entry.skill)));
    add({ ...(found ?? defaultEntry(skill, isNamed)), skill });
  }
  reply.skills.forEach(add);

  const list = [...new Set(skills.values())].map((entry) => ({
    ...entry,
    priority: getPriority(entry),
  }));
  const isMet = ({ met, evidence }) => met && containsQuote(resumeText, evidence);

  return {
    summary: reply.summary,
    scores: {
      overall: getScore(list),
      technical: getScore(list.filter(({ type }) => type === 'technical')),
      soft: getScore(list.filter(({ type }) => type === 'soft')),
    },
    skills: list,
    matchingQualifications: reply.qualifications
      .filter(isMet)
      .map(({ qualification, evidence }) => ({ qualification, evidence })),
    missingQualifications: reply.qualifications
      .filter((item) => !isMet(item))
      .map(({ qualification }) => qualification),
  };
}

// Every gap, most urgent first.
export function getGaps({ skills }) {
  return skills
    .filter(({ status }) => status !== 'matched')
    .sort((a, b) => PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority));
}
