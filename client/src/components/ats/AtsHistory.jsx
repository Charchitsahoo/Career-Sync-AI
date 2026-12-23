import { useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteReport } from '../../api/atsReports.js';
import { buttonClass } from '../Button.jsx';
import MatchBadges from './MatchBadges.jsx';

const MAX_COMPARED = 3;

const actionClass =
  'rounded text-sm font-medium underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-50';

function HistoryRow({ report, onDeleted, selection }) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);
  const title = report.jobTitle || 'Untitled job';

  async function handleDelete() {
    setDeleting(true);
    setError(null);
    try {
      await deleteReport(report.id);
      onDeleted();
    } catch (deleteError) {
      setError(deleteError.message);
      setDeleting(false);
    }
  }

  return (
    <li className="py-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <Link to={`/ats/${report.id}`} className="font-medium break-words text-teal-700 underline">
            {title}
            {report.company && ` at ${report.company}`}
          </Link>
          <p className="mt-1 text-sm break-words text-slate-600">
            {report.resumeName},{' '}
            {new Date(report.createdAt).toLocaleString(undefined, {
              dateStyle: 'medium',
              timeStyle: 'short',
            })}
          </p>
        </div>
        <p className="text-lg font-semibold text-slate-900 tabular-nums">{report.overallScore}</p>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <MatchBadges
          title="Matching keywords"
          items={report.matchingKeywords}
          kind="matching"
          emptyText="None found."
        />
        <MatchBadges
          title="Missing skills"
          items={report.missingSkills}
          kind="missing"
          emptyText="None missing."
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-5">
        {confirming ? (
          <>
            <span className="text-sm text-slate-800">Permanently delete this report?</span>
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
            <Link to={`/ats/${report.id}`} className={`${actionClass} text-teal-700`}>
              View report
            </Link>
            {selection && (
              <label className="flex items-center gap-2 text-sm text-slate-800">
                <input
                  type="checkbox"
                  aria-label={`Compare report for ${title}`}
                  checked={selection.isSelected}
                  disabled={selection.isFull && !selection.isSelected}
                  onChange={selection.toggle}
                  className="size-4 accent-teal-700"
                />
                Compare
              </label>
            )}
            <button
              type="button"
              aria-label={`Delete report for ${title}`}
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

export default function AtsHistory({ reports, onDeleted }) {
  const [chosen, setChosen] = useState([]);
  // Leaves out reports deleted since they were chosen.
  const selected = chosen.filter((id) => reports.some((report) => report.id === id));

  const toggle = (id) =>
    setChosen(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);

  if (reports.length === 0) {
    return <p className="text-slate-600">No reports yet. Your results will be saved here.</p>;
  }
  return (
    <>
      {reports.length > 1 && (
        <div className="mb-4 flex min-h-9 flex-wrap items-center gap-4">
          {selected.length > 1 && (
            <Link to={`/ats/compare?ids=${selected.join(',')}`} className={buttonClass}>
              Compare {selected.length} reports
            </Link>
          )}
          <p className="text-sm text-slate-600">
            Tick two or three reports to compare them side by side.
          </p>
        </div>
      )}
      <ul className="divide-y divide-slate-200 border-y border-slate-200">
        {reports.map((report) => (
          <HistoryRow
            key={report.id}
            report={report}
            onDeleted={onDeleted}
            selection={
              reports.length > 1 && {
                isSelected: selected.includes(report.id),
                isFull: selected.length >= MAX_COMPARED,
                toggle: () => toggle(report.id),
              }
            }
          />
        ))}
      </ul>
    </>
  );
}
