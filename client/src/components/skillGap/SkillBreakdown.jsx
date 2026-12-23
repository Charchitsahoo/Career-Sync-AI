import { MATCHES } from './skillGapLabels.js';

// One bar split by how many skills are matched, partial and missing.
export default function SkillBreakdown({ skills }) {
  const groups = Object.entries(MATCHES).map(([status, style]) => ({
    ...style,
    status,
    count: skills.filter((skill) => skill.status === status).length,
  }));

  return (
    <div>
      <div aria-hidden="true" className="flex h-3 gap-0.5 overflow-hidden rounded-full">
        {groups
          .filter(({ count }) => count > 0)
          .map(({ status, count, label, fill }) => (
            <div
              key={status}
              title={`${label}: ${count}`}
              className={fill}
              style={{ flexGrow: count, flexBasis: 0 }}
            />
          ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-700">
        {groups.map(({ status, count, label, icon: Icon, text }) => (
          <li key={status} className="flex items-center gap-1.5">
            <Icon aria-hidden="true" className={`size-4 ${text}`} />
            {label}
            <span className="font-semibold text-slate-900 tabular-nums">{count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
