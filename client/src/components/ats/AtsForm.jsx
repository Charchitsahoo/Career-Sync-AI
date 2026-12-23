import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createReport } from '../../api/atsReports.js';
import Button from '../Button.jsx';
import FormField from '../FormField.jsx';

const MAX_DESCRIPTION_LENGTH = 15_000;

export default function AtsForm({ resumes }) {
  const navigate = useNavigate();
  const [descriptionLength, setDescriptionLength] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    const details = Object.fromEntries(new FormData(event.currentTarget));
    setSubmitting(true);
    setError(null);

    try {
      const report = await createReport(details);
      navigate(`/ats/${report.id}`);
    } catch (submitError) {
      setError(submitError);
      setSubmitting(false);
    }
  }

  const fieldErrors = error?.fieldErrors ?? {};
  const hasFieldErrors = Object.keys(fieldErrors).length > 0;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <FormField as="select" label="Resume" name="resumeId" error={fieldErrors.resumeId}>
        {resumes.map((resume) => (
          <option key={resume.id} value={resume.id}>
            {resume.originalName}
          </option>
        ))}
      </FormField>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          label="Job title (optional)"
          name="jobTitle"
          maxLength={120}
          error={fieldErrors.jobTitle}
        />
        <FormField
          label="Company (optional)"
          name="company"
          maxLength={120}
          error={fieldErrors.company}
        />
      </div>

      <FormField
        as="textarea"
        rows={10}
        label="Job description"
        name="jobDescription"
        error={fieldErrors.jobDescription}
        hint={
          descriptionLength > 0
            ? `${descriptionLength.toLocaleString()} of ${MAX_DESCRIPTION_LENGTH.toLocaleString()} characters`
            : 'Paste the full text, including the requirements'
        }
        onChange={(event) => setDescriptionLength(event.target.value.trim().length)}
      />

      {error && !hasFieldErrors && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
          {error.message}
        </p>
      )}

      <div>
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Checking' : 'Check ATS compatibility'}
        </Button>
        <p role="status" className="mt-3 text-sm text-slate-600">
          {submitting
            ? 'Gemini is comparing your resume with the job. This can take up to a minute or so.'
            : 'Your resume text and the job description are sent to Google Gemini.'}
        </p>
      </div>
    </form>
  );
}
