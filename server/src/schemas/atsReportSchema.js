import { z } from 'zod';

// What Gemini must return. atsScoring.js checks it against the source text and
// works out the final report.
const text = z.string().trim().max(3000);
const textList = (description) => z.array(text.min(1)).max(100).describe(description);
const score = (description) => z.int().min(0).max(100).describe(description);
const evidence = text.describe('Exact words copied from the resume, or an empty string if none');

export const atsReportSchema = z.object({
  isJobDescription: z.boolean().describe('False if the text is clearly not a job description'),
  summary: text.describe('Two or three sentences on how well the resume fits this job'),
  keywords: z
    .array(
      z.object({
        keyword: text.min(1).describe('Copied exactly as written in the job description'),
        type: z.enum(['technical_skill', 'other']),
        evidence,
      }),
    )
    .max(100),
  qualifications: z
    .array(
      z.object({
        requirement: text.min(1).describe('One qualification the job asks for'),
        met: z.boolean(),
        evidence,
      }),
    )
    .max(50),
  experienceScore: score('How relevant the work experience and projects are to this job'),
  educationScore: score('How well the education fits. 100 if the job has no education requirement'),
  relevantExperience: z
    .array(z.object({ evidence, relevance: text.describe('Why it matters for this job') }))
    .max(50),
  unmetRequirements: textList('Where the resume does not meet the job requirements'),
  strengths: textList('Strengths of this resume for this job'),
  weaknesses: textList('Weaknesses of this resume for this job'),
  skillsToHighlight: z
    .array(z.object({ skill: text.min(1), evidence, advice: text }))
    .max(50)
    .describe('Skills already in the resume that deserve more prominence for this job'),
  sectionImprovements: z.array(z.object({ section: text, action: text })).max(50),
  projectSuggestions: textList('How to describe existing projects better for this job'),
  alignmentSuggestions: textList('How to align the existing content with this job'),
});
