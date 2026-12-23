import AppHeader from '../components/AppHeader.jsx';
import ResumeSection from '../components/ResumeSection.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  const joined = new Date(user.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' });

  return (
    <>
      <AppHeader />

      <main className="mx-auto max-w-4xl px-6 py-10">
        <h1 className="text-3xl font-bold tracking-tight break-words text-slate-900">
          Welcome, {user.name}
        </h1>

        <ResumeSection />

        <h2 className="mt-10 text-lg font-semibold text-slate-900">Your account</h2>
        <dl className="mt-4 divide-y divide-slate-200 border-y border-slate-200">
          <div className="flex flex-wrap justify-between gap-x-4 py-4">
            <dt className="text-slate-600">Email</dt>
            <dd className="font-medium break-all text-slate-900">{user.email}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-x-4 py-4">
            <dt className="text-slate-600">Member since</dt>
            <dd className="font-medium text-slate-900">{joined}</dd>
          </div>
        </dl>
      </main>
    </>
  );
}
