import getScoreBand from './scoreBand.js';

export default function ScoreBar({ label, score }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <span className="font-medium text-slate-900">{label}</span>
        <span className="shrink-0 text-slate-600">
          {getScoreBand(score)}{' '}
          <span className="ml-1 font-semibold text-slate-900 tabular-nums">{score}</span>
        </span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={score}
        className="mt-2 h-2 overflow-hidden rounded-full bg-teal-100"
      >
        <div className="h-full rounded-full bg-teal-700" style={{ width: `${score}%` }} />
      </div>
    </div>
  );
}
