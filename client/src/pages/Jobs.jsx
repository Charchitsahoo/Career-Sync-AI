import { useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { fetchJobs } from '../api/jobs.js';
import { fetchResumes } from '../api/resumes.js';
import AppHeader from '../components/AppHeader.jsx';
import JobCard from '../components/jobs/JobCard.jsx';
import JobFilters from '../components/jobs/JobFilters.jsx';
import LoadStatus from '../components/LoadStatus.jsx';
import Pagination from '../components/Pagination.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import useLoad from '../hooks/useLoad.js';

const FILTERS = ['search', 'location', 'level', 'type'];

const tabClass = (active) =>
  `border-b-2 px-1 pb-3 text-sm font-medium ${active ? 'border-teal-700 text-slate-900' : 'border-transparent text-slate-600 hover:text-slate-900'}`;

function EmptyState({ isSaved, isFiltered, isAdmin }) {
  if (isFiltered) return 'No jobs match these filters. Try clearing some of them.';
  if (isSaved) return 'No saved jobs yet. Use Save on any job to keep it here.';
  if (isAdmin) {
    return (
      <>
        There are no job listings yet.{' '}
        <Link to="/admin/jobs/new" className="font-medium text-teal-700 underline">
          Add the first one
        </Link>
      </>
    );
  }
  return 'There are no job listings yet. Please check back later.';
}

export default function Jobs() {
  const { user } = useAuth();
  // The address holds every filter, so Back and refresh keep them.
  const [params, setParams] = useSearchParams();
  const queryString = params.toString();
  const load = useCallback(
    (signal) => fetchJobs(Object.fromEntries(new URLSearchParams(queryString)), signal),
    [queryString],
  );
  const { data, reload, ...state } = useLoad(load);
  const resumes = useLoad(fetchResumes);

  const isSaved = params.get('saved') === 'true';
  const isFiltered = FILTERS.some((name) => params.get(name));

  function update(changes) {
    const next = new URLSearchParams(params);
    next.delete('page');
    for (const [name, value] of Object.entries(changes)) {
      if (value) next.set(name, value);
      else next.delete(name);
    }
    setParams(next);
  }

  function changePage(page) {
    update({ page: String(page) });
    window.scrollTo({ top: 0 });
  }

  const resumeQuery = data?.resume ? `?resumeId=${data.resume.id}` : '';

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Job recommendations</h1>
        <p className="mt-2 text-slate-600">
          {data?.resume
            ? `Matched against ${data.resume.originalName}. Percentages are estimates.`
            : 'Jobs matched to the skills in your resume.'}
        </p>

        <div className="mt-6 flex gap-6 border-b border-slate-200">
          <button
            type="button"
            aria-pressed={!isSaved}
            className={tabClass(!isSaved)}
            onClick={() => update({ saved: '' })}
          >
            All jobs
          </button>
          <button
            type="button"
            aria-pressed={isSaved}
            className={tabClass(isSaved)}
            onClick={() => update({ saved: 'true' })}
          >
            Saved jobs
          </button>
        </div>

        <div className="mt-6">
          <JobFilters
            params={params}
            resumes={resumes.data ?? []}
            canClear={isFiltered}
            onChange={update}
            onClear={() => update({ search: '', location: '', level: '', type: '' })}
          />
        </div>

        {data ? (
          <>
            {!data.resume && (
              <p className="mt-6 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
                <Link to="/dashboard" className="font-medium underline">
                  Upload a resume
                </Link>{' '}
                to see how well each job matches you.
              </p>
            )}
            <p role="status" className="mt-6 text-sm text-slate-600">
              {data.total} {data.total === 1 ? 'job' : 'jobs'}
            </p>
            {data.jobs.length > 0 ? (
              <ul className="mt-3 space-y-5">
                {data.jobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    detailsPath={`/jobs/${job.id}${resumeQuery}`}
                    onSavedChange={isSaved ? reload : undefined}
                  />
                ))}
              </ul>
            ) : (
              <p className="mt-3 rounded-lg border border-slate-200 p-6 text-slate-700">
                <EmptyState isSaved={isSaved} isFiltered={isFiltered} isAdmin={user.isAdmin} />
              </p>
            )}
            <Pagination page={data.page} totalPages={data.totalPages} onChange={changePage} />
          </>
        ) : (
          <LoadStatus {...state} onRetry={reload} loadingText="Finding jobs" />
        )}
      </main>
    </>
  );
}
