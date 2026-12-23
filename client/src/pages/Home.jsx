import StatusRow from '../components/StatusRow.jsx';
import useHealth from '../hooks/useHealth.js';

function getApiStatus({ loading, health }) {
  if (loading) return { value: 'Checking', tone: 'pending' };
  return health ? { value: 'Connected', tone: 'ok' } : { value: 'Unavailable', tone: 'error' };
}

function getDatabaseStatus({ loading, health }) {
  if (loading) return { value: 'Checking', tone: 'pending' };
  if (!health) return { value: 'Unknown', tone: 'pending' };
  if (health.database === 'connected') return { value: 'Connected', tone: 'ok' };
  if (health.database === 'connecting') return { value: 'Connecting', tone: 'warning' };
  return { value: 'Not connected', tone: 'warning' };
}

export default function Home() {
  const { refresh, ...state } = useHealth();

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-6 py-12">
      <h1 className="text-4xl font-bold tracking-tight text-slate-900">CareerSync AI</h1>
      <p className="mt-3 text-lg text-slate-600">
        Understand your resume, close skill gaps and find jobs that fit.
      </p>

      <section aria-labelledby="status-heading" className="mt-10">
        <div className="flex items-center justify-between">
          <h2 id="status-heading" className="text-lg font-semibold text-slate-900">
            System status
          </h2>
          <button
            type="button"
            onClick={refresh}
            disabled={state.loading}
            className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-60"
          >
            Check again
          </button>
        </div>

        <dl aria-live="polite" className="mt-4 divide-y divide-slate-200 border-y border-slate-200">
          <StatusRow label="Backend API" {...getApiStatus(state)} />
          <StatusRow label="MongoDB" {...getDatabaseStatus(state)} />
        </dl>

        {state.error && (
          <p role="alert" className="mt-4 text-sm text-red-700">
            {state.error}
          </p>
        )}
      </section>
    </main>
  );
}
