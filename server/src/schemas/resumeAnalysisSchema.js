import { z } from 'zod';

// One schema does two jobs: it tells Gemini what to return, and it validates
// the reply before anything is saved.
const score = (description) => z.int().min(0).max(100).describe(description);
const text = z.string().trim().max(3000);
const textList = (description) => z.array(text.min(1)).max(100).describe(description);

export const resumeAnalysisSchema = z.object({
  isResume: z.boolean().describe('False if the document is clearly not a resume or CV'),
  summary: text.describe('Two or three sentences on how the resume comes across'),
  scores: z.object({
    overall: score('Overall quality, consistent with the category scores'),
    technicalSkills: score('Relevance, depth and evidence of technical skills'),
    experience: score('Quality and impact of work experience'),
    projects: score('Quality and impact of projects'),
    education: score('Clarity and completeness of education'),
    structure: score('Structure, order, clarity and wording of the text'),
  }),
  technicalSkills: textList('Technical skills stated in the resume'),
  softSkills: textList('Soft skills stated or clearly shown in the resume'),
  education: z
    .array(z.object({ qualification: text, institution: text, period: text }))
    .max(50),
  workExperience: z
    .array(z.object({ title: text, organization: text, period: text, summary: text }))
    .max(50),
  projects: z
    .array(z.object({ name: text, description: text, technologies: z.array(text).max(100) }))
    .max(50),
  certifications: textList('Certifications stated in the resume'),
  strengths: textList('What the resume does well'),
  weaknesses: textList('What weakens the resume'),
  missingInformation: textList('Expected sections or details that are absent'),
  suggestions: z
    .array(
      z.object({
        priority: z.enum(['high', 'medium', 'low']),
        area: text.describe('Short name of the section or topic'),
        action: text.describe('One specific change to make'),
      }),
    )
    .max(50),
  projectRecommendations: textList('How to improve the project descriptions'),
  experienceRecommendations: textList('How to improve the experience section'),
});
