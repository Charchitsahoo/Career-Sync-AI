import { z } from 'zod';
import { EMPLOYMENT_TYPES, EXPERIENCE_LEVELS } from '../models/Job.js';

const MAX_SKILLS = 40;

const label = (name, max = 150) =>
  z
    .string({ error: `Enter the ${name}` })
    .trim()
    .min(1, `Enter the ${name}`)
    .max(max, `Use ${max} characters or fewer`);

export function isPublicWebUrl(value) {
  if (!URL.canParse(value)) return false;
  const { protocol, hostname, username } = new URL(value);
  return ['http:', 'https:'].includes(protocol) && hostname.includes('.') && !username;
}

function removeDuplicates(skills) {
  const unique = new Map();
  for (const skill of skills) {
    if (!unique.has(skill.toLowerCase())) unique.set(skill.toLowerCase(), skill);
  }
  return [...unique.values()];
}

// Validates every listing, whether from the admin page or a future job API.
export const jobSchema = z.object({
  title: label('job title'),
  company: label('company'),
  location: label('location'),
  description: z
    .string({ error: 'Paste the job description' })
    .trim()
    .min(100, 'Paste the full job description, at least 100 characters')
    .max(15_000, 'Use 15,000 characters or fewer'),
  requiredSkills: z
    .array(z.string().trim().max(60, 'Each skill must be 60 characters or fewer'), {
      error: 'Add at least one required skill',
    })
    .transform((skills) => removeDuplicates(skills.filter(Boolean)))
    .refine((skills) => skills.length > 0, 'Add at least one required skill')
    .refine((skills) => skills.length <= MAX_SKILLS, `Add at most ${MAX_SKILLS} skills`),
  experienceLevel: z.enum(EXPERIENCE_LEVELS, 'Choose an experience level'),
  employmentType: z.enum(EMPLOYMENT_TYPES, 'Choose an employment type'),
  salary: z.string().trim().max(100, 'Use 100 characters or fewer').default(''),
  source: label('source'),
  applicationUrl: z
    .string({ error: 'Enter the application link' })
    .trim()
    .max(2000, 'This link is too long')
    .refine(isPublicWebUrl, 'Enter a full link that starts with https://')
    .transform((value) => new URL(value).href),
  isVerified: z.boolean().default(false),
  isOpen: z.boolean().default(true),
});

const optionalText = z.string().trim().max(100).default('');

// Values from the address bar. Anything invalid falls back to the default.
export const jobQuerySchema = z.object({
  search: optionalText.catch(''),
  location: optionalText.catch(''),
  level: z.enum(EXPERIENCE_LEVELS).optional().catch(undefined),
  type: z.enum(EMPLOYMENT_TYPES).optional().catch(undefined),
  sort: z.enum(['match', 'newest']).catch('match'),
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
  saved: z.literal('true').optional().catch(undefined),
  closed: z.literal('true').optional().catch(undefined),
  resumeId: z.string().optional().catch(undefined),
});
