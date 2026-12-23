import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteJob, fetchJobs } from '../api/jobs.js';
import AppHeader from '../components/AppHeader.jsx';
import { buttonClass } from '../components/Button.jsx';
import ListingStatus from '../components/jobs/ListingStatus.jsx';
import LoadStatus from '../components/LoadStatus.jsx';
import Pagination from '../components/Pagination.jsx';
import useLoad from '../hooks/useLoad.js';

const actionClass = 'text-sm font-medium underline disabled:opacity-50';

function AdminJobRow({ job, onDeleted }) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);

  async function handleDelete() {
    setDeleting(true);
    setError(null);
    try {
      await deleteJob(job.id);
      onDeleted();
    } catch (deleteError) {
      setError(deleteError.message);
      setDeleting(false);
    }
  }

  return (
    <li className="py-4">
      <p className="font-medium break-words text-slate-900">
        {job.title} at {job.company}
      </p>
      <ListingStatus job={job} />
      <div className="mt-2 flex flex-wrap items-center gap-5">
        {confirming ? (
          <>
            <span className="text-sm text-slate-800">
              Permanently delete this job for everyone?
            </span>
            <button
              type="button"
              disabled={deleting}
              className={`${actionClass} text-red-700`}
              onClick={handleDelete}
            >
              {deleting ? 'Deleting' : 'Delete'}
            </button>
            <button
              type="button"
              disabled={deleting}
              className={`${actionClass} text-teal-700`}
              onClick={() => setConfirming(false)}
            >
              Keep
            </button>
          </>
        ) : (
          <>
            <Link
              to={`/admin/jobs/${job.id}`}
              aria-label={`Edit ${job.title} at ${job.company}`}
              className={`${actionClass} text-teal-700`}
            >
              Edit
            </Link>
            <button
              type="button"
              aria-label={`Delete ${job.title} at ${job.company}`}
              className={`${actionClass} text-red-700`}
              onClick={() => setConfirming(true)}
            >
              Delete
            </button>
          </>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </li>
  );
}

export default function AdminJobs() {
  const [page, setPage] = useState(1);
  const load = useCallback(
    (signal) => fetchJobs({ closed: 'true', sort: 'newest', page }, signal),
    [page],
  );
  const { data, reload, ...state } = useLoad(load);

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Manage jobs</h1>
          <Link to="/admin/jobs/new" className={buttonClass}>
            Add job
          </Link>
        </div>
        <p className="mt-2 text-slate-600">
          Add only real openings, copied from their original source with permission to share.
        </p>

        {data ? (
          <>
            {data.jobs.length > 0 ? (
              <ul className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
                {data.jobs.map((job) => (
                  <AdminJobRow key={job.id} job={job} onDeleted={reload} />
                ))}
              </ul>
            ) : (
              <p className="mt-8 text-slate-600">No jobs on this page.</p>
            )}
            <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
          </>
        ) : (
          <LoadStatus {...state} onRetry={reload} loadingText="Loading jobs" />
        )}
      </main>
    </>
  );
}
