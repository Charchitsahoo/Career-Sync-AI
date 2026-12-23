import { ExternalLink } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteApplication, fetchApplication, updateApplication } from '../api/applications.js';
import Card from '../components/analysis/Card.jsx';
import ApplicationForm from '../components/applications/ApplicationForm.jsx';
import LoadStatus from '../components/LoadStatus.jsx';
import useLoad from '../hooks/useLoad.js';

const linkClass = 'text-sm font-medium text-teal-700 underline';

function DeleteApplication({ id, onDeleted }) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);

  async function handleDelete() {
    setDeleting(true);
    setError(null);
    try {
      await deleteApplication(id);
      onDeleted();
    } catch (deleteError) {
      setError(deleteError.message);
      setDeleting(false);
    }
  }

  return (
    <div className="mt-6 flex flex-wrap items-center gap-5">
      {confirming ? (
        <>
          <span className="text-sm text-slate-800">
            Permanently delete this application and its notes?
          </span>
          <button
            type="button"
            disabled={deleting}
            onClick={handleDelete}
            className="text-sm font-medium text-red-700 underline disabled:opacity-50"
          >
            {deleting ? 'Deleting' : 'Delete'}
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={() => setConfirming(false)}
            className={linkClass}
          >
            Keep
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="text-sm font-medium text-red-700 underline"
        >
          Delete application
        </button>
      )}
      {error && (
        <p role="alert" className="w-full text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

function ApplicationContent({ application }) {
  const navigate = useNavigate();
  const { id, jobId, jobUrl, title, company } = application;

  return (
    <>
      <h1 className="mt-6 text-3xl font-bold tracking-tight break-words text-slate-900">{title}</h1>
      <p className="mt-1 text-lg break-words text-slate-700">{company}</p>
      <div className="mt-3 mb-8 flex flex-wrap gap-5">
        {jobId && (
          <Link to={`/jobs/${jobId}`} className={linkClass}>
            View job and match
          </Link>
        )}
        {jobUrl && (
          <a href={jobUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
            Original job page
            <ExternalLink aria-hidden="true" className="ml-1 inline size-3.5" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
      </div>
      <Card title="Application details">
        <ApplicationForm
          application={application}
          submitLabel="Save changes"
          onSubmit={async (values) => {
            await updateApplication(id, values);
            navigate('/applications');
          }}
        />
      </Card>
      <DeleteApplication id={id} onDeleted={() => navigate('/applications')} />
    </>
  );
}

export default function EditApplication() {
  const { id } = useParams();
  const load = useCallback((signal) => fetchApplication(id, signal), [id]);
  const { data, reload, ...state } = useLoad(load);

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <Link to="/applications" className={linkClass}>
        Back to application tracker
      </Link>
      {data ? (
        <ApplicationContent key={data.id} application={data} />
      ) : (
        <LoadStatus {...state} onRetry={reload} loadingText="Loading application" />
      )}
    </main>
  );
}
