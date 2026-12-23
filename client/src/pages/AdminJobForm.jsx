import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createJob, fetchJob, updateJob } from '../api/jobs.js';
import AppHeader from '../components/AppHeader.jsx';
import Button from '../components/Button.jsx';
import FormField from '../components/FormField.jsx';
import { formatDate, LEVELS, TYPES } from '../components/jobs/jobLabels.js';
import LoadStatus from '../components/LoadStatus.jsx';
import useLoad from '../hooks/useLoad.js';

function readForm(form) {
  const { requiredSkills, ...values } = Object.fromEntries(new FormData(form));
  return {
    ...values,
    requiredSkills: requiredSkills.split(/[,\n]/),
    isVerified: values.isVerified === 'on',
    isOpen: values.isOpen === 'on',
  };
}

function Checkbox({ name, label, hint, defaultChecked }) {
  return (
    <label className="flex items-start gap-3 text-slate-800">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="mt-1 size-4 accent-teal-700"
      />
      <span>
        {label}
        {hint && <span className="block text-sm text-slate-600">{hint}</span>}
      </span>
    </label>
  );
}

function JobForm({ job }) {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const fieldErrors = error?.fieldErrors ?? {};

  async function handleSubmit(event) {
    event.preventDefault();
    const values = readForm(event.currentTarget);
    setSubmitting(true);
    setError(null);

    try {
      await (job ? updateJob(job.id, values) : createJob(values));
      navigate('/admin/jobs');
    } catch (submitError) {
      setError(submitError);
      setSubmitting(false);
    }
  }

  const field = (name) => ({ name, defaultValue: job?.[name] ?? '', error: fieldErrors[name] });

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Job title" {...field('title')} />
        <FormField label="Company" {...field('company')} />
        <FormField label="Location" hint="City, or Remote" {...field('location')} />
        <FormField label="Salary (optional)" {...field('salary')} />
        <FormField as="select" label="Experience level" {...field('experienceLevel')}>
          <option value="">Choose one</option>
          {Object.entries(LEVELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </FormField>
        <FormField as="select" label="Employment type" {...field('employmentType')}>
          <option value="">Choose one</option>
          {Object.entries(TYPES).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </FormField>
      </div>

      <FormField as="textarea" rows={10} label="Job description" {...field('description')} />
      <FormField
        as="textarea"
        rows={3}
        label="Required skills"
        hint="Separate skills with commas, for example: React, Node.js, Communication"
        {...field('requiredSkills')}
        defaultValue={job?.requiredSkills.join(', ') ?? ''}
      />
      <FormField
        label="Application link"
        type="url"
        hint="The original page where people apply"
        {...field('applicationUrl')}
      />
      <FormField
        label="Source"
        hint="Where you found it, for example: Company careers page"
        {...field('source')}
      />

      <Checkbox
        name="isVerified"
        label="I opened the application link today and the job is still open"
        hint={
          job?.verifiedAt
            ? `Last checked on ${formatDate(job.verifiedAt)}`
            : 'Without this, the job is shown as a curated listing that is not confirmed.'
        }
      />
      <Checkbox
        name="isOpen"
        label="Show this job to users"
        hint="Clear this when the job closes."
        defaultChecked={job?.isOpen ?? true}
      />

      {error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
          {error.message}
        </p>
      )}
      <Button type="submit" disabled={submitting}>
        {submitting ? 'Saving' : job ? 'Save changes' : 'Add job'}
      </Button>
    </form>
  );
}

function EditJob({ id }) {
  const load = useCallback((signal) => fetchJob(id, undefined, signal), [id]);
  const { data, reload, ...state } = useLoad(load);

  return data ? (
    <JobForm job={data.job} />
  ) : (
    <LoadStatus {...state} onRetry={reload} loadingText="Loading job" />
  );
}

export default function AdminJobForm() {
  const { id } = useParams();

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <Link to="/admin/jobs" className="text-sm font-medium text-teal-700 underline">
          Back to manage jobs
        </Link>
        <h1 className="mt-6 text-3xl font-bold tracking-tight text-slate-900">
          {id ? 'Edit job' : 'Add job'}
        </h1>
        {id ? <EditJob key={id} id={id} /> : <JobForm />}
      </main>
    </>
  );
}
