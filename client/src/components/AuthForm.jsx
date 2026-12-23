import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from './Button.jsx';
import FormField from './FormField.jsx';

// Shared by the login and register pages. The server does the validation.
export default function AuthForm({
  title,
  notice,
  fields,
  submitLabel,
  busyLabel,
  onSubmit,
  footer,
}) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setSubmitting(true);
    setError(null);

    try {
      await onSubmit(values);
    } catch (submitError) {
      setError(submitError);
      setSubmitting(false);
    }
  }

  const fieldErrors = error?.fieldErrors ?? {};
  const hasFieldErrors = Object.keys(fieldErrors).length > 0;

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-6 py-12">
      <Link to="/" className="font-semibold text-teal-700">
        CareerSync AI
      </Link>
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">{title}</h1>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        {notice && !error && (
          <p role="status" className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
            {notice}
          </p>
        )}
        {error && !hasFieldErrors && (
          <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
            {error.message}
          </p>
        )}
        {fields.map((field) => (
          <FormField key={field.name} error={fieldErrors[field.name]} {...field} />
        ))}
        <Button type="submit" disabled={submitting} className="w-full">
          {submitting ? busyLabel : submitLabel}
        </Button>
      </form>

      <p className="mt-6 text-sm text-slate-600">{footer}</p>
    </main>
  );
}
