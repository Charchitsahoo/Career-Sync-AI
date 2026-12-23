const RADIUS = 52;
const LENGTH = 2 * Math.PI * RADIUS;

export default function ScoreRing({ score, label, unit = '', caption = 'out of 100' }) {
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={score}
      className="relative size-40 shrink-0"
    >
      <svg viewBox="0 0 120 120" aria-hidden="true" className="size-full -rotate-90">
        <circle cx="60" cy="60" r={RADIUS} fill="none" strokeWidth="9" className="stroke-teal-100" />
        {score > 0 && (
          <circle
            cx="60"
            cy="60"
            r={RADIUS}
            fill="none"
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={`${(score / 100) * LENGTH} ${LENGTH}`}
            className="stroke-teal-700"
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-bold text-slate-900">
          {score}
          {unit}
        </span>
        <span className="text-sm text-slate-600">{caption}</span>
      </div>
    </div>
  );
}
