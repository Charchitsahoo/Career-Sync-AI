import { Link } from 'react-router-dom';
import Button, { buttonClass } from '../components/Button.jsx';
import StatusRow from '../components/StatusRow.jsx';
import { useAuth } from '../context/AuthContext.jsx';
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
  const { status } = useAuth();

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-6 py-12">
      <h1 className="text-4xl font-bold tracking-tight text-slate-900">CareerSync AI</h1>
      <p className="mt-3 text-lg text-slate-600">
        Understand your resume, close skill gaps and find jobs that fit.
      </p>

      <nav aria-label="Account" className="mt-6 flex items-center gap-5">
        {status === 'guest' ? (
          <>
            <Link to="/register" className={buttonClass}>
              Create account
            </Link>
            <Link to="/login" className="text-sm font-medium text-teal-700 underline">
              Log in
            </Link>
          </>
        ) : (
          <Link to="/dashboard" className={buttonClass}>
            Go to dashboard
          </Link>
        )}
      </nav>

      <section aria-labelledby="status-heading" className="mt-10">
        <div className="flex items-center justify-between">
          <h2 id="status-heading" className="text-lg font-semibold text-slate-900">
            System status
          </h2>
          <Button onClick={refresh} disabled={state.loading}>
            Check again
          </Button>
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
