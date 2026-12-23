import { Bookmark, BookmarkCheck } from 'lucide-react';
import { useState } from 'react';
import { saveJob, unsaveJob } from '../../api/jobs.js';

export default function SaveButton({ job, onChange }) {
  const [saved, setSaved] = useState(job.isSaved);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const Icon = saved ? BookmarkCheck : Bookmark;

  async function handleClick() {
    setBusy(true);
    setError(null);
    try {
      await (saved ? unsaveJob(job.id) : saveJob(job.id));
      setSaved(!saved);
      onChange?.();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        aria-pressed={saved}
        aria-label={`${saved ? 'Remove from saved' : 'Save'}: ${job.title} at ${job.company}`}
        disabled={busy}
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-60"
      >
        <Icon aria-hidden="true" className={`size-4 ${saved ? 'text-teal-700' : ''}`} />
        {saved ? 'Saved' : 'Save'}
      </button>
      {error && (
        <p role="alert" className="w-full text-sm text-red-700">
          {error}
        </p>
      )}
    </>
  );
}
