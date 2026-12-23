import { Link } from 'react-router-dom';
import { fetchReports } from '../api/atsReports.js';
import { fetchResumes } from '../api/resumes.js';
import AppHeader from '../components/AppHeader.jsx';
import AtsForm from '../components/ats/AtsForm.jsx';
import AtsHistory from '../components/ats/AtsHistory.jsx';
import { buttonClass } from '../components/Button.jsx';
import LoadStatus from '../components/LoadStatus.jsx';
import useLoad from '../hooks/useLoad.js';

export default function AtsChecker() {
  const resumes = useLoad(fetchResumes);
  const reports = useLoad(fetchReports);

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          ATS compatibility checker
        </h1>
        <p className="mt-2 text-slate-600">
          Compare a resume with a job description. The score is an AI-generated estimate, not a score
          from an employer&apos;s ATS.
        </p>

        <div className="mt-8">
          {resumes.status !== 'ready' ? (
            <LoadStatus {...resumes} onRetry={resumes.reload} loadingText="Loading your resumes" />
          ) : resumes.data.length > 0 ? (
            <AtsForm resumes={resumes.data} />
          ) : (
            <div className="rounded-lg bg-slate-100 p-6">
              <p className="text-slate-800">Upload a resume first, then come back to compare it.</p>
              <Link to="/dashboard" className={`${buttonClass} mt-4`}>
                Go to your resumes
              </Link>
            </div>
          )}
        </div>

        <h2 className="mt-12 mb-4 text-lg font-semibold text-slate-900">Previous reports</h2>
        {reports.status !== 'ready' ? (
          <LoadStatus {...reports} onRetry={reports.reload} loadingText="Loading your reports" />
        ) : (
          <AtsHistory reports={reports.data} onDeleted={reports.reload} />
        )}
      </main>
    </>
  );
}
