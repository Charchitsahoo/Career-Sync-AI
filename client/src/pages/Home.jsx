import { Briefcase, ClipboardList, FileText, ScanSearch, TrendingUp } from 'lucide-react';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchHealth } from '../api/health.js';
import { buttonClass } from '../components/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const FEATURES = [
  [FileText, 'Resume analysis', 'Get a score, strengths, weaknesses and specific improvements.'],
  [ScanSearch, 'ATS checker', 'See which keywords and skills a job asks for that you leave out.'],
  [Briefcase, 'Job matching', 'Compare your skills with job listings and save the good ones.'],
  [TrendingUp, 'Skill gaps', 'Follow a learning roadmap for the role you want.'],
  [ClipboardList, 'Application tracker', 'Move each application from saved to offered.'],
];

export default function Home() {
  const { status } = useAuth();

  // Wakes a sleeping server while the visitor reads, so logging in is quick.
  useEffect(() => {
    const controller = new AbortController();
    fetchHealth(controller.signal).catch(() => {});
    return () => controller.abort();
  }, []);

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

      <ul className="mt-10 divide-y divide-slate-200 border-y border-slate-200">
        {FEATURES.map(([Icon, name, description]) => (
          <li key={name} className="flex gap-4 py-4">
            <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-teal-700" />
            <div>
              <h2 className="font-semibold text-slate-900">{name}</h2>
              <p className="text-slate-600">{description}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-slate-600">
        Scores are AI-generated estimates, not scores from an employer&apos;s ATS.
      </p>
    </main>
  );
}
