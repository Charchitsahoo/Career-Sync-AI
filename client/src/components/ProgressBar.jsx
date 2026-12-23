export default function ProgressBar({ label, percentage, detail }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <span className="min-w-0 font-medium break-words text-slate-900">{label}</span>
        <span className="shrink-0 text-slate-600 tabular-nums">{detail ?? `${percentage}%`}</span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
        className="mt-2 h-2 overflow-hidden rounded-full bg-teal-100"
      >
        <div className="h-full rounded-full bg-teal-700" style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}
