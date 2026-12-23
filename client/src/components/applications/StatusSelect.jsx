import { STATUS_LABELS } from './applicationLabels.js';

export default function StatusSelect({ application, status, onChange }) {
  return (
    <select
      aria-label={`Status of ${application.title} at ${application.company}`}
      value={status}
      onChange={(event) => onChange(event.target.value)}
      className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-900 focus:outline-2 focus:outline-teal-700"
    >
      {Object.entries(STATUS_LABELS).map(([value, label]) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>
  );
}
