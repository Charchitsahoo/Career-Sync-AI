import ApiError from '../utils/ApiError.js';

const MAX_LABEL_LENGTH = 120;
const MIN_DESCRIPTION_LENGTH = 100;
const MAX_DESCRIPTION_LENGTH = 15_000;

// Non-strings become '', which also blocks query objects.
const asText = (value) => (typeof value === 'string' ? value.replaceAll('\0', '').trim() : '');

export default function validateAtsRequest(req, res, next) {
  const resumeId = asText(req.body?.resumeId);
  const jobTitle = asText(req.body?.jobTitle);
  const company = asText(req.body?.company);
  const jobDescription = asText(req.body?.jobDescription).replace(/\r\n?/g, '\n');
  const errors = {};

  if (!resumeId) errors.resumeId = 'Choose a resume';
  if (jobTitle.length > MAX_LABEL_LENGTH) {
    errors.jobTitle = `Use ${MAX_LABEL_LENGTH} characters or fewer`;
  }
  if (company.length > MAX_LABEL_LENGTH) {
    errors.company = `Use ${MAX_LABEL_LENGTH} characters or fewer`;
  }
  if (!jobDescription) {
    errors.jobDescription = 'Paste the job description';
  } else if (jobDescription.length < MIN_DESCRIPTION_LENGTH) {
    errors.jobDescription = `Paste the full job description, at least ${MIN_DESCRIPTION_LENGTH} characters`;
  } else if (jobDescription.length > MAX_DESCRIPTION_LENGTH) {
    errors.jobDescription = `Shorten it to ${MAX_DESCRIPTION_LENGTH.toLocaleString('en')} characters or fewer`;
  }

  if (Object.keys(errors).length > 0) {
    throw new ApiError(400, 'Please check the highlighted fields', errors);
  }
  req.body = { resumeId, jobTitle, company, jobDescription };
  next();
}
