import { containsQuote, containsTerm, normalize } from '../utils/textMatch.js';

// Share of the overall score. Parts that do not apply are left out.
const WEIGHTS = { technicalSkills: 40, keywords: 20, experience: 25, education: 15 };

const percentage = (part, total) => (total === 0 ? null : Math.round((part / total) * 100));

function overallScore(scores) {
  const parts = Object.entries(WEIGHTS).filter(([name]) => scores[name] !== null);
  const totalWeight = parts.reduce((sum, [, weight]) => sum + weight, 0);
  return Math.round(parts.reduce((sum, [name, weight]) => sum + scores[name] * weight, 0) / totalWeight);
}

// Keeps keywords that really are in the job description, once each, and
// decides from the resume text whether each one matches.
function checkKeywords(keywords, resumeText, jobDescription) {
  const unique = new Map();

  for (const { keyword, type, evidence } of keywords) {
    const key = normalize(keyword);
    if (unique.has(key) || !containsQuote(jobDescription, keyword)) continue;

    const literal = containsTerm(resumeText, keyword);
    unique.set(key, {
      keyword,
      type,
      literal,
      evidence,
      matched: literal || containsQuote(resumeText, evidence),
    });
  }
  return [...unique.values()];
}

// Turns Gemini's comparison into the final report. Claims that quote the
// resume are dropped unless the quote is really there. Returns null if the job
// description gave no usable keywords.
export function buildAtsReport(comparison, resumeText, jobDescription) {
  const isProven = ({ evidence }) => containsQuote(resumeText, evidence);
  const keywords = checkKeywords(comparison.keywords, resumeText, jobDescription);
  if (keywords.length === 0) return null;

  const names = (type, matched) =>
    keywords
      .filter((item) => item.type === type && item.matched === matched)
      .map((item) => item.keyword);

  const technicalSkills = keywords.filter((item) => item.type === 'technical_skill');
  const matchedCount = keywords.filter((item) => item.matched).length;
  const scores = {
    keywords: percentage(matchedCount, keywords.length),
    technicalSkills: percentage(
      technicalSkills.filter((item) => item.matched).length,
      technicalSkills.length,
    ),
    experience: comparison.experienceScore,
    education: comparison.educationScore,
  };

  const isMet = (item) => item.met && isProven(item);

  return {
    summary: comparison.summary,
    scores: { overall: overallScore(scores), ...scores },
    keywordCounts: { matched: matchedCount, total: keywords.length },
    matchingSkills: names('technical_skill', true),
    missingSkills: names('technical_skill', false),
    matchingKeywords: names('other', true),
    missingKeywords: names('other', false),
    matchingQualifications: comparison.qualifications
      .filter(isMet)
      .map(({ requirement, evidence }) => ({ requirement, evidence })),
    missingQualifications: comparison.qualifications
      .filter((item) => !isMet(item))
      .map((item) => item.requirement),
    relevantExperience: comparison.relevantExperience.filter(isProven),
    unmetRequirements: comparison.unmetRequirements,
    strengths: comparison.strengths,
    weaknesses: comparison.weaknesses,
    // Proven, but worded differently: safe to add the job's own wording.
    keywordsToAdd: keywords
      .filter((item) => item.matched && !item.literal)
      .map(({ keyword, evidence }) => ({ keyword, evidence })),
    skillsToHighlight: comparison.skillsToHighlight
      .filter(isProven)
      .map(({ skill, advice }) => ({ skill, advice })),
    sectionImprovements: comparison.sectionImprovements,
    projectSuggestions: comparison.projectSuggestions,
    alignmentSuggestions: comparison.alignmentSuggestions,
  };
}
