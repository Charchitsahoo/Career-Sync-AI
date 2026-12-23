import getSkillNames from '../utils/skillAliases.js';
import { containsQuote, containsTerm, normalize } from '../utils/textMatch.js';

// Share of the reviewed score. Skills are counted by rules, not by the AI.
const WEIGHTS = { skills: 0.5, experience: 0.3, education: 0.2 };

const percentage = (part, total) => Math.round((part / total) * 100);

// Returns a function that tells whether the resume names a skill. It remembers
// answers, because many jobs ask for the same skills.
export function createSkillChecker(resumeText) {
  const known = new Map();

  return (skill) => {
    const key = skill.toLowerCase();
    if (!known.has(key)) {
      known.set(key, getSkillNames(skill).some((name) => containsTerm(resumeText, name)));
    }
    return known.get(key);
  };
}

// The instant match: the share of required skills named in the resume.
export function buildQuickMatch(requiredSkills, hasSkill) {
  const matchingSkills = requiredSkills.filter(hasSkill);

  return {
    type: 'quick',
    score: percentage(matchingSkills.length, requiredSkills.length),
    matchingSkills,
    missingSkills: requiredSkills.filter((skill) => !hasSkill(skill)),
  };
}

// Adds Gemini's context to the quick match. Anything it claims about the
// resume counts only if the words it quotes are really there.
export function buildReviewedMatch(quickMatch, review, requiredSkills, resumeText) {
  const isProven = ({ evidence }) => containsQuote(resumeText, evidence);
  const provenSkills = new Set(review.skills.filter(isProven).map(({ skill }) => normalize(skill)));
  const hasSkill = (skill) =>
    quickMatch.matchingSkills.includes(skill) || provenSkills.has(normalize(skill));

  const { matchingSkills, missingSkills, score } = buildQuickMatch(requiredSkills, hasSkill);
  const scores = {
    skills: score,
    experience: review.experienceScore,
    education: review.educationScore,
  };
  const isMet = (item) => item.met && isProven(item);

  return {
    type: 'reviewed',
    score: Math.round(
      Object.entries(WEIGHTS).reduce((sum, [name, weight]) => sum + scores[name] * weight, 0),
    ),
    scores,
    matchingSkills,
    missingSkills,
    summary: review.summary,
    matchingRequirements: review.requirements
      .filter(isMet)
      .map(({ requirement, evidence }) => ({ requirement, evidence })),
    missingRequirements: review.requirements
      .filter((item) => !isMet(item))
      .map(({ requirement }) => requirement),
    relevantExperience: review.relevantExperience.filter(isProven),
    recommendations: review.recommendations,
  };
}
