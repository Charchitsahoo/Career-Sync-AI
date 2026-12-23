import { Link } from 'react-router-dom';

// value: null shows "None yet", never a made-up number.
export default function StatTile({ label, value, detail, icon: Icon, to }) {
  return (
    <Link
      to={to}
      className="block min-w-0 rounded-lg border border-slate-200 p-4 transition-colors hover:border-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:p-5"
    >
      <span className="flex items-start justify-between gap-2 text-sm font-medium text-slate-600">
        {label}
        <Icon aria-hidden="true" className="size-4.5 shrink-0 text-teal-700" />
      </span>
      {value === null ? (
        <span className="mt-3 block font-medium text-slate-900">None yet</span>
      ) : (
        <span className="mt-2 block text-3xl font-bold text-slate-900 tabular-nums">{value}</span>
      )}
      {detail && <span className="mt-1 block text-sm break-words text-slate-600">{detail}</span>}
    </Link>
  );
}
