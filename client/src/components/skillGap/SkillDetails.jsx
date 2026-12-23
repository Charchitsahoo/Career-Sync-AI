import { EmptyText } from '../analysis/Card.jsx';
import PriorityBadge from './PriorityBadge.jsx';
import { LEVEL_LABELS, MATCHES } from './skillGapLabels.js';

function SkillRow({ skill }) {
  const { icon: Icon, text } = MATCHES[skill.status];

  return (
    <li>
      <details className="group py-3">
        <summary className="flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-2 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">
          <Icon aria-hidden="true" className={`size-5 shrink-0 ${text}`} />
          <span className="min-w-0 flex-1 basis-32 font-medium break-words text-slate-900">
            {skill.skill}
          </span>
          {skill.priority && <PriorityBadge priority={skill.priority} />}
          <span className="text-sm font-medium text-teal-700 underline">
            <span className="group-open:hidden">Details</span>
            <span className="hidden group-open:inline">Hide</span>
          </span>
        </summary>
        <dl className="mt-3 space-y-3 pl-8 text-slate-700">
          <div>
            <dt className="text-sm font-medium text-slate-900">Your level</dt>
            <dd>
              {LEVEL_LABELS[skill.currentLevel]}. This role needs{' '}
              {LEVEL_LABELS[skill.targetLevel].toLowerCase()}.
            </dd>
          </div>
          {skill.assessment && (
            <div>
              <dt className="text-sm font-medium text-slate-900">What your resume shows</dt>
              <dd className="break-words">
                {skill.assessment}
                {skill.evidence && <span className="mt-1 block">“{skill.evidence}”</span>}
              </dd>
            </div>
          )}
          <div>
            <dt className="text-sm font-medium text-slate-900">Why it matters</dt>
            <dd className="break-words">{skill.reason}</dd>
          </div>
        </dl>
      </details>
    </li>
  );
}

export default function SkillDetails({ skills, emptyText }) {
  if (skills.length === 0) return <EmptyText>{emptyText}</EmptyText>;

  return (
    <ul className="-my-3 divide-y divide-slate-200">
      {skills.map((skill) => (
        <SkillRow key={skill.skill} skill={skill} />
      ))}
    </ul>
  );
}
