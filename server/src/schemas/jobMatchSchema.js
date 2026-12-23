import { z } from 'zod';

// What Gemini must return. jobScoring.js checks it against the resume.
const text = z.string().trim().max(3000);
const score = (description) => z.int().min(0).max(100).describe(description);
const evidence = text.describe('Exact words copied from the resume, or an empty string if none');

export const jobMatchSchema = z.object({
  summary: text.describe('Two or three sentences on why this job does or does not suit them'),
  skills: z
    .array(z.object({ skill: text.min(1), evidence }))
    .max(100)
    .describe('One entry for each skill listed in skills_to_check'),
  requirements: z
    .array(z.object({ requirement: text.min(1), met: z.boolean(), evidence }))
    .max(50)
    .describe('Education, experience, soft skill and qualification requirements of the job'),
  experienceScore: score('How well the work experience and projects suit this job and its level'),
  educationScore: score('How well the education fits. 100 if the job has no education requirement'),
  relevantExperience: z
    .array(z.object({ evidence, relevance: text.describe('Why it matters for this job') }))
    .max(50)
    .describe('Work experience and projects that are relevant to this job'),
  recommendations: z.array(text.min(1)).max(20).describe('Specific ways to present a better match'),
});
