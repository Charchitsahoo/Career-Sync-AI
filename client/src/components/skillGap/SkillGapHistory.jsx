import { useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteSkillGap } from '../../api/skillGaps.js';
import { formatDate } from '../jobs/jobLabels.js';
import ProgressBar from '../ProgressBar.jsx';
import { getTargetName } from './skillGapLabels.js';

const actionClass = 'rounded text-sm font-medium underline disabled:opacity-50';

function HistoryRow({ skillGap, onDeleted }) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);
  const { id, progress, nextTask } = skillGap;
  const name = getTargetName(skillGap);

  async function handleDelete() {
    setDeleting(true);
    setError(null);
    try {
      await deleteSkillGap(id);
      onDeleted();
    } catch (deleteError) {
      setError(deleteError.message);
      setDeleting(false);
    }
  }

  return (
    <li className="py-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <Link to={`/skill-gaps/${id}`} className="font-medium break-words text-teal-700 underline">
            {name}
          </Link>
          <p className="mt-1 text-sm break-words text-slate-600">
            {skillGap.resumeName}, {formatDate(skillGap.createdAt)}
          </p>
        </div>
        <p className="shrink-0 text-sm text-slate-600">
          <span className="text-lg font-semibold text-slate-900 tabular-nums">
            {skillGap.overallScore}%
          </span>{' '}
          compatible
        </p>
      </div>

      {progress && (
        <div className="mt-3 max-w-md">
          <ProgressBar
            label="Roadmap"
            percentage={progress.percentage}
            detail={`${progress.done} of ${progress.total} tasks`}
          />
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-5">
        {confirming ? (
          <>
            <span className="text-sm text-slate-800">
              Permanently delete this analysis{progress && ', its roadmap and your progress'}?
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
            {nextTask && (
              <Link
                to={`/skill-gaps/${id}?view=roadmap`}
                aria-label={`Continue learning for ${name}`}
                className={`${actionClass} text-teal-700`}
              >
                {progress.done > 0 ? 'Continue learning' : 'Start learning'}
              </Link>
            )}
            <button
              type="button"
              aria-label={`Delete analysis for ${name}`}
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

export default function SkillGapHistory({ skillGaps, onDeleted }) {
  if (skillGaps.length === 0) {
    return (
      <p className="text-slate-600">
        No analyses yet. Your results and learning roadmaps will be saved here.
      </p>
    );
  }
  return (
    <ul className="divide-y divide-slate-200 border-y border-slate-200">
      {skillGaps.map((skillGap) => (
        <HistoryRow key={skillGap.id} skillGap={skillGap} onDeleted={onDeleted} />
      ))}
    </ul>
  );
}
