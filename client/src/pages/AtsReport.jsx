import { useCallback, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchReport } from '../api/atsReports.js';
import AppHeader from '../components/AppHeader.jsx';
import AtsReportView from '../components/ats/AtsReportView.jsx';
import LoadStatus from '../components/LoadStatus.jsx';
import useLoad from '../hooks/useLoad.js';

export default function AtsReport() {
  const { id } = useParams();
  const load = useCallback((signal) => fetchReport(id, signal), [id]);
  const { data: report, ...state } = useLoad(load);

  // Arriving from the form leaves the page scrolled down.
  // The braces matter: scrollTo can return a promise, which is not a cleanup.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <Link to="/ats" className="text-sm font-medium text-teal-700 underline">
          Back to ATS checker
        </Link>
        {report ? (
          <>
            <h1 className="mt-6 text-3xl font-bold tracking-tight break-words text-slate-900">
              {report.jobTitle || 'Untitled job'}
              {report.company && ` at ${report.company}`}
            </h1>
            <p className="mt-2 mb-8 break-words text-slate-600">
              Compared with {report.resumeName} on{' '}
              {new Date(report.createdAt).toLocaleString(undefined, {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </p>
            <AtsReportView report={report} />
          </>
        ) : (
          <LoadStatus {...state} onRetry={state.reload} loadingText="Loading report" />
        )}
      </main>
    </>
  );
}
