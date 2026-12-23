import { z } from 'zod';
import { EXPERIENCE_LEVELS } from '../models/Job.js';
import { LEVELS, SKILL_STATUSES, STAGES } from '../models/SkillGap.js';

// --- Requests from the client ---

export const skillGapRequestSchema = z
  .object({
    resumeId: z.string({ error: 'Choose a resume' }).min(1, 'Choose a resume'),
    jobId: z.string({ error: 'Choose a job' }).default(''),
    targetRole: z
      .string({ error: 'Enter a job role' })
      .transform((value) => value.replace(/[\s\0]+/g, ' ').trim())
      .pipe(z.string().max(100, 'Use 100 characters or fewer'))
      .default(''),
    experienceLevel: z.enum(EXPERIENCE_LEVELS, 'Choose an experience level').default('entry'),
  })
  .refine(({ jobId, targetRole }) => jobId || targetRole.length >= 2, {
    path: ['targetRole'],
    message: 'Choose a job or enter a job role',
  });

export const skillProgressSchema = z
  .object({
    status: z.enum(SKILL_STATUSES, 'Choose a valid status').optional(),
    currentLevel: z.enum(LEVELS, 'Choose a valid level').optional(),
  })
  .refine(({ status, currentLevel }) => status || currentLevel, {
    path: ['status'],
    message: 'Choose a status or a level',
  });

export const taskProgressSchema = z.object({
  isDone: z.boolean({ error: 'Say whether the task is done' }),
});

// --- Replies from Gemini ---

const text = z.string().trim().max(3000);
const TARGET_LEVELS = LEVELS.filter((level) => level !== 'none');

export const skillGapReplySchema = z.object({
  isRealRole: z.boolean().describe('False if the target is not a recognisable job role'),
  summary: text.describe('Two or three sentences on how close the candidate is to this role'),
  skills: z
    .array(
      z.object({
        skill: text.min(1).max(80),
        type: z.enum(['technical', 'soft']),
        importance: z.enum(['essential', 'important', 'helpful']),
        status: z.enum(['matched', 'partial', 'missing']),
        evidence: text.describe('Exact words copied from the resume, or an empty string if none'),
        currentLevel: z.enum(LEVELS),
        targetLevel: z.enum(TARGET_LEVELS).describe('The level this role needs'),
        assessment: text.describe('What the resume shows about this skill, in one sentence'),
        reason: text.min(1).describe('Why this skill matters for this role, in one sentence'),
      }),
    )
    .min(1)
    .max(80),
  qualifications: z
    .array(z.object({ qualification: text.min(1), met: z.boolean(), evidence: text }))
    .max(30)
    .describe('Education, certificates and experience the role asks for'),
});

export const roadmapReplySchema = z.object({
  skills: z
    .array(
      z.object({
        skill: text.min(1).describe('Same spelling as in skills_to_learn'),
        stage: z.enum(STAGES).describe('When to learn it, counting prerequisites'),
        topics: z.array(text.min(1).max(200)).min(1).max(12).describe('3 to 5 topics, in order'),
        project: z.object({
          title: text.min(1).max(200),
          description: text.min(1).describe('What to build or do, in one to three sentences'),
        }),
        hours: z.int().min(1).max(200).describe('Realistic study hours, including the project'),
        resourceIds: z.array(text).max(20).describe('Up to 3 ids from the resources list'),
      }),
    )
    .min(1)
    .max(30),
});
