import { useState } from 'react';
import Card from '../components/analysis/Card.jsx';
import Button from '../components/Button.jsx';
import FormField from '../components/FormField.jsx';
import { formatDate } from '../components/jobs/jobLabels.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Settings() {
  const { user, rename, logout } = useAuth();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    const name = new FormData(event.currentTarget).get('name');
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      await rename(name);
      setSaved(true);
    } catch (saveError) {
      setError(saveError);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">Settings</h1>

      <div className="mt-8 space-y-6">
        <Card title="Your profile">
          <form onSubmit={handleSubmit} noValidate className="max-w-md space-y-4">
            <FormField
              label="Name"
              name="name"
              autoComplete="name"
              maxLength={80}
              defaultValue={user.name}
              error={error?.fieldErrors?.name}
            />
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving' : 'Save name'}
            </Button>
            <p role="status" className="text-sm text-teal-800">
              {saved && 'Your name was saved.'}
            </p>
            {error && !error.fieldErrors?.name && (
              <p role="alert" className="text-sm text-red-700">
                {error.message}
              </p>
            )}
          </form>
        </Card>

        <Card title="Your account">
          <dl className="space-y-3">
            <div>
              <dt className="text-sm text-slate-600">Email</dt>
              <dd className="font-medium break-all text-slate-900">{user.email}</dd>
            </div>
            <div>
              <dt className="text-sm text-slate-600">Member since</dt>
              <dd className="font-medium text-slate-900">{formatDate(user.createdAt)}</dd>
            </div>
          </dl>
          <Button className="mt-6" onClick={logout}>
            Log out
          </Button>
        </Card>
      </div>
    </main>
  );
}
