import { Link, useParams, useSearchParams } from 'react-router-dom';
import AnalysisHistory from '../components/analysis/AnalysisHistory.jsx';
import AnalysisReport from '../components/analysis/AnalysisReport.jsx';
import Button from '../components/Button.jsx';
import useAnalyses from '../hooks/useAnalyses.js';

function LoadError({ message, onRetry }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-4 py-6">
      <p className="text-red-700">{message}</p>
      <Button onClick={onRetry}>Try again</Button>
    </div>
  );
}

// Shown only when the resume's present text has not been analysed.
function AnalyzePanel({ hasHistory, run, onAnalyze }) {
  return (
    <section className="rounded-lg bg-slate-100 p-6">
      <h2 className="font-semibold text-slate-900">
        {hasHistory ? 'Your resume has changed' : 'Get feedback on this resume'}
      </h2>
      <p className="mt-2 text-slate-700">
        {hasHistory
          ? 'The results below are for an earlier version. Re-analyze to score the current one.'
          : 'You will get scores, strengths, weaknesses and specific improvements.'}
      </p>
      <p className="mt-2 text-sm text-slate-600">
        The resume text, including any contact details in it, is sent to Google Gemini.
      </p>
      <Button className="mt-5" disabled={run.busy} onClick={onAnalyze}>
        {run.busy ? 'Analyzing' : hasHistory ? 'Re-analyze resume' : 'Analyze resume'}
      </Button>
      {run.busy && (
        <p role="status" className="mt-3 animate-pulse text-sm text-slate-700">
          Gemini is reading your resume. This can take up to a minute or so.
        </p>
      )}
      {run.error && (
        <p role="alert" className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
          {run.error}
        </p>
      )}
    </section>
  );
}

function AnalysisContent({ resumeId, initialId }) {
  const { status, data, error, analysis, analysisError, selectedId, select, run, analyze, retry } =
    useAnalyses(resumeId, initialId);

  if (status === 'loading') {
    return (
      <p role="status" className="py-6 text-slate-600">
        Loading analysis
      </p>
    );
  }
  if (status === 'error') return <LoadError message={error} onRetry={retry} />;

  const { resume, history, currentAnalysisId } = data;

  // The history sits below the results, so bring the results into view.
  function showFromHistory(id) {
    select(id);
    window.scrollTo({ top: 0 });
  }

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight break-words text-slate-900">
        Resume analysis
      </h1>
      <p className="mt-2 break-all text-slate-600">{resume.originalName}</p>

      <div className="mt-8 space-y-6">
        {run.done && (
          <p role="status" className="rounded-md bg-teal-50 px-3 py-2 text-sm text-teal-900">
            Analysis complete. The results are saved, so you can come back to them any time.
          </p>
        )}
        {!currentAnalysisId && (
          <AnalyzePanel hasHistory={history.length > 0} run={run} onAnalyze={analyze} />
        )}
        {analysis && analysis.id !== currentAnalysisId && (
          <p className="rounded-md bg-amber-50 px-3 py-2 text-sm break-words text-amber-900">
            Showing results for an earlier version: {analysis.resumeName},{' '}
            {new Date(analysis.createdAt).toLocaleString(undefined, {
              dateStyle: 'medium',
              timeStyle: 'short',
            })}
          </p>
        )}
        {analysis && <AnalysisReport analysis={analysis} />}
        {!analysis && analysisError && <LoadError message={analysisError} onRetry={retry} />}
        {!analysis && !analysisError && selectedId && (
          <p role="status" className="py-6 text-slate-600">
            Loading results
          </p>
        )}
        {history.length > 0 && (
          <AnalysisHistory
            history={history}
            currentId={currentAnalysisId}
            selectedId={selectedId}
            onSelect={showFromHistory}
          />
        )}
      </div>
    </>
  );
}

export default function ResumeAnalysis() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const initialId = params.get('analysisId') ?? undefined;

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <Link to="/resumes" className="text-sm font-medium text-teal-700 underline">
        Back to your resumes
      </Link>
      <div className="mt-6">
        <AnalysisContent key={`${id}-${initialId}`} resumeId={id} initialId={initialId} />
      </div>
    </main>
  );
}
