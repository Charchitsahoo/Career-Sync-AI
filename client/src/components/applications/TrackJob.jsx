import { useState } from 'react';
import { Link } from 'react-router-dom';
import { trackJob } from '../../api/applications.js';
import { STATUS_LABELS } from './applicationLabels.js';

const className = 'px-2 py-2 text-sm font-medium text-teal-700 underline disabled:opacity-60';

// Adds a job listing to the tracker, or links to it if it is there already.
export default function TrackJob({ jobId, initial }) {
  const [application, setApplication] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function handleClick() {
    setBusy(true);
    setError(null);
    try {
      setApplication(await trackJob(jobId));
    } catch (trackError) {
      setError(trackError.message);
    } finally {
      setBusy(false);
    }
  }

  if (application) {
    return (
      <Link to={`/applications/${application.id}`} className={className}>
        In your tracker: {STATUS_LABELS[application.status]}
      </Link>
    );
  }
  return (
    <>
      <button type="button" disabled={busy} onClick={handleClick} className={className}>
        {busy ? 'Adding' : 'Track application'}
      </button>
      {error && (
        <p role="alert" className="w-full text-sm text-red-700">
          {error}
        </p>
      )}
    </>
  );
}
