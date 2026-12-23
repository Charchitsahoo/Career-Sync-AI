// Keys match EXPERIENCE_LEVELS and EMPLOYMENT_TYPES in server/src/models/Job.js.
export const LEVELS = {
  internship: 'Internship',
  entry: 'Entry level',
  mid: 'Mid level',
  senior: 'Senior',
};

export const TYPES = {
  'full-time': 'Full-time',
  'part-time': 'Part-time',
  contract: 'Contract',
  temporary: 'Temporary',
  internship: 'Internship',
};

export const formatDate = (value) =>
  new Date(value).toLocaleDateString(undefined, { dateStyle: 'medium' });
