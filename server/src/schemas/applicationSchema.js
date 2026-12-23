import { z } from 'zod';
import { APPLICATION_STATUSES } from '../models/Application.js';
import { isPublicWebUrl } from './jobSchema.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const toDay = (time) => new Date(time).toISOString().slice(0, 10);

const status = z.enum(APPLICATION_STATUSES, 'Choose a valid status');

const required = (name) =>
  z
    .string({ error: `Enter the ${name}` })
    .trim()
    .min(1, `Enter the ${name}`)
    .max(150, 'Use 150 characters or fewer');

const optional = (max) =>
  z.string({ error: 'Enter text' }).trim().max(max, `Use ${max} characters or fewer`).default('');

// Tomorrow in UTC is allowed, because it can already be today for the user.
const appliedOn = z
  .union([z.literal(''), z.iso.date()], { error: 'Enter a valid date' })
  .refine((day) => day <= toDay(Date.now() + DAY_MS), 'This date is in the future')
  .refine((day) => !day || day >= '2000-01-01', 'Enter a valid date')
  .default('');

export const applicationSchema = z
  .object({
    title: required('job title'),
    company: required('company'),
    location: optional(150),
    salary: optional(100),
    jobUrl: optional(2000).refine(
      (value) => !value || isPublicWebUrl(value),
      'Enter a full link that starts with https://',
    ),
    status: status.default('saved'),
    appliedOn,
    interviewAt: z
      .union([z.literal(''), z.iso.datetime()], { error: 'Enter a valid date and time' })
      .default('')
      .transform((value) => (value ? new Date(value) : null)),
    notes: optional(5000),
  })
  .refine(
    // One day of slack, again because of time zones.
    ({ appliedOn: day, interviewAt }) =>
      !day || !interviewAt || interviewAt.getTime() >= Date.parse(day) - DAY_MS,
    { path: ['interviewAt'], message: 'The interview cannot be before you applied' },
  );

export const trackJobSchema = z.object({
  jobId: z.string({ error: 'Choose a job' }).min(1, 'Choose a job'),
  status: status.default('saved'),
  appliedOn,
});

export const statusChangeSchema = z.object({ status, appliedOn });

// Values from the address bar. Anything invalid falls back to the default.
export const applicationQuerySchema = z.object({
  search: z.string().trim().max(100).catch(''),
  status: z.enum(APPLICATION_STATUSES).optional().catch(undefined),
  sort: z.enum(['updated', 'applied', 'company']).catch('updated'),
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
  limit: z.coerce.number().int().min(1).max(200).catch(10),
});
