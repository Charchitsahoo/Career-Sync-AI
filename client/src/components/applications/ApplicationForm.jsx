import { useState } from 'react';
import Button from '../Button.jsx';
import FormField from '../FormField.jsx';
import { STATUS_LABELS, toDay, toLocalInput } from './applicationLabels.js';

function readForm(form) {
  const values = Object.fromEntries(new FormData(form));
  const isSent = values.status !== 'saved';
  return {
    ...values,
    appliedOn: values.appliedOn || (isSent ? toDay(new Date()) : ''),
    interviewAt: values.interviewAt ? new Date(values.interviewAt).toISOString() : '',
  };
}

export default function ApplicationForm({ application, submitLabel, onSubmit }) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const fieldErrors = error?.fieldErrors ?? {};

  async function handleSubmit(event) {
    event.preventDefault();
    const values = readForm(event.currentTarget);
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(values);
    } catch (submitError) {
      setError(submitError);
      setSubmitting(false);
    }
  }

  const field = (name) => ({
    name,
    defaultValue: application?.[name] ?? '',
    error: fieldErrors[name],
  });

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Job title" maxLength={150} {...field('title')} />
        <FormField label="Company" maxLength={150} {...field('company')} />
        <FormField label="Location (optional)" maxLength={150} {...field('location')} />
        <FormField label="Salary (optional)" maxLength={100} {...field('salary')} />
        <FormField
          as="select"
          label="Status"
          {...field('status')}
          defaultValue={application?.status ?? 'saved'}
        >
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </FormField>
        <FormField
          label="Date applied"
          type="date"
          max={toDay(new Date())}
          hint="Set to today if you leave it empty after applying"
          {...field('appliedOn')}
        />
        <FormField
          label="Interview (optional)"
          type="datetime-local"
          {...field('interviewAt')}
          defaultValue={toLocalInput(application?.interviewAt)}
        />
        <FormField label="Job link (optional)" type="url" {...field('jobUrl')} />
      </div>
      <FormField as="textarea" rows={5} label="Notes (optional)" maxLength={5000} {...field('notes')} />

      {error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
          {error.message}
        </p>
      )}
      <Button type="submit" disabled={submitting}>
        {submitting ? 'Saving' : submitLabel}
      </Button>
    </form>
  );
}
