import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createSkillGap } from '../../api/skillGaps.js';
import Button from '../Button.jsx';
import FormField from '../FormField.jsx';
import { LEVELS } from '../jobs/jobLabels.js';

// Suggestions only. Any role can be typed.
const COMMON_ROLES = [
  'Android developer',
  'Backend developer',
  'Business analyst',
  'Cloud engineer',
  'Cybersecurity analyst',
  'Data analyst',
  'Data scientist',
  'DevOps engineer',
  'Digital marketer',
  'Frontend developer',
  'Full stack developer',
  'Machine learning engineer',
  'Product manager',
  'QA engineer',
  'UX designer',
];

function TargetOption({ value, label, current, onChange }) {
  return (
    <label className="flex items-center gap-2 text-slate-800">
      <input
        type="radio"
        name="targetType"
        value={value}
        checked={current === value}
        onChange={() => onChange(value)}
        className="size-4 accent-teal-700"
      />
      {label}
    </label>
  );
}

export default function SkillGapForm({ resumes, jobs, initialResumeId, initialJobId }) {
  const navigate = useNavigate();
  const [targetType, setTargetType] = useState(jobs.length > 0 ? 'job' : 'role');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const fieldErrors = error?.fieldErrors ?? {};
  const hasFieldErrors = Object.keys(fieldErrors).length > 0;

  async function handleSubmit(event) {
    event.preventDefault();
    const { targetType: ignored, ...target } = Object.fromEntries(
      new FormData(event.currentTarget),
    );
    setSubmitting(true);
    setError(null);

    try {
      const skillGap = await createSkillGap(target);
      navigate(`/skill-gaps/${skillGap.id}`);
    } catch (submitError) {
      setError(submitError);
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <FormField
        as="select"
        label="Resume"
        name="resumeId"
        defaultValue={initialResumeId}
        error={fieldErrors.resumeId}
      >
        {resumes.map((resume) => (
          <option key={resume.id} value={resume.id}>
            {resume.originalName}
          </option>
        ))}
      </FormField>

      {jobs.length > 0 && (
        <fieldset>
          <legend className="text-sm font-medium text-slate-800">Compare it with</legend>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
            <TargetOption
              value="job"
              label="A job listing"
              current={targetType}
              onChange={setTargetType}
            />
            <TargetOption
              value="role"
              label="A role I enter"
              current={targetType}
              onChange={setTargetType}
            />
          </div>
        </fieldset>
      )}

      {targetType === 'job' ? (
        <FormField
          as="select"
          label="Job"
          name="jobId"
          defaultValue={initialJobId}
          hint="Your best matches. For any other job, open it from Jobs."
          error={fieldErrors.jobId}
        >
          {jobs.map((job) => (
            <option key={job.id} value={job.id}>
              {job.title} at {job.company}
            </option>
          ))}
        </FormField>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            label="Target role"
            name="targetRole"
            list="common-roles"
            autoComplete="off"
            maxLength={100}
            hint="Choose a suggestion or type your own"
            error={fieldErrors.targetRole}
          />
          <datalist id="common-roles">
            {COMMON_ROLES.map((role) => (
              <option key={role} value={role} />
            ))}
          </datalist>
          <FormField
            as="select"
            label="Experience level"
            name="experienceLevel"
            defaultValue="entry"
            error={fieldErrors.experienceLevel}
          >
            {Object.entries(LEVELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </FormField>
        </div>
      )}

      {error && !hasFieldErrors && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
          {error.message}
        </p>
      )}

      <div>
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Analyzing' : 'Analyze skill gaps'}
        </Button>
        <p role="status" className="mt-3 text-sm text-slate-600">
          {submitting
            ? 'Gemini is comparing your resume with the role. This can take up to a minute or so.'
            : 'Your resume text and the target role are sent to Google Gemini.'}
        </p>
      </div>
    </form>
  );
}
