import { Suspense } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Button from './Button.jsx';

function SessionStatus({ error, retry }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col items-start justify-center gap-4 px-6">
      <p role={error ? 'alert' : 'status'} className="text-slate-700">
        {error || 'Loading your account'}
      </p>
      {error && <Button onClick={retry}>Try again</Button>}
    </main>
  );
}

export function ProtectedRoute() {
  const { status, error, retry } = useAuth();
  const location = useLocation();

  if (status === 'authenticated') {
    return (
      <Suspense fallback={<SessionStatus />}>
        <Outlet />
      </Suspense>
    );
  }
  if (status === 'guest') {
    const from = location.pathname + location.search;
    return <Navigate to="/login" replace state={{ from }} />;
  }
  return <SessionStatus error={error} retry={retry} />;
}

// Hides admin pages. The server enforces the rule.
export function AdminRoute() {
  const { user } = useAuth();
  return user.isAdmin ? <Outlet /> : <Navigate to="/dashboard" replace />;
}

// For login and register. Also sends users onward right after they log in.
export function GuestRoute() {
  const { status, error, retry } = useAuth();
  const location = useLocation();

  if (status === 'guest') return <Outlet />;
  if (status === 'authenticated') {
    return <Navigate to={location.state?.from ?? '/dashboard'} replace />;
  }
  return <SessionStatus error={error} retry={retry} />;
}
