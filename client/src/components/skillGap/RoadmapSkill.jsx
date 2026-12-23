import { ExternalLink } from 'lucide-react';
import FormField from '../FormField.jsx';
import PriorityBadge from './PriorityBadge.jsx';
import { LEVEL_LABELS, STATUS_LABELS } from './skillGapLabels.js';

function Options({ labels }) {
  return Object.entries(labels).map(([value, label]) => (
    <option key={value} value={value}>
      {label}
    </option>
  ));
}

const headingClass = 'text-sm font-semibold text-slate-900';

export default function RoadmapSkill({ skill, isOpen, onToggle, pending, onSkill, onTask }) {
  const status = pending[`status-${skill.id}`] ?? skill.status;
  const level = pending[`currentLevel-${skill.id}`] ?? skill.currentLevel;
  const tasks = skill.tasks.map((task) => ({ ...task, isDone: pending[task.id] ?? task.isDone }));
  const done = tasks.filter(({ isDone }) => isDone).length;

  return (
    <li id={`skill-${skill.id}`} className="scroll-mt-20 lg:scroll-mt-6 rounded-lg border border-slate-200">
      <h4>
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={onToggle}
          className="flex w-full flex-wrap items-center gap-x-3 gap-y-2 rounded-lg p-5 text-left hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-teal-700"
        >
          <span className="min-w-0 flex-1 basis-40 font-semibold break-words text-slate-900">
            {skill.name}
          </span>
          <PriorityBadge priority={skill.priority} />
          <span className="text-sm text-slate-600">
            {STATUS_LABELS[status]}, {done} of {tasks.length} tasks
          </span>
        </button>
      </h4>

      {isOpen && (
        <div className="space-y-6 border-t border-slate-200 p-5">
          <div>
            <p className="break-words text-slate-700">{skill.reason}</p>
            <p className="mt-2 text-sm text-slate-600">
              Started at: {LEVEL_LABELS[skill.startLevel]}. Goal: {LEVEL_LABELS[skill.targetLevel]}.
              About {skill.hours} {skill.hours === 1 ? 'hour' : 'hours'}.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              as="select"
              label="Status"
              name={`status-${skill.id}`}
              value={status}
              onChange={(event) => onSkill(skill.id, 'status', event.target.value)}
            >
              <Options labels={STATUS_LABELS} />
            </FormField>
            <FormField
              as="select"
              label="Your level now"
              name={`currentLevel-${skill.id}`}
              value={level}
              onChange={(event) => onSkill(skill.id, 'currentLevel', event.target.value)}
            >
              <Options labels={LEVEL_LABELS} />
            </FormField>
          </div>

          <div>
            <h5 className={headingClass}>What to study and do</h5>
            <ul className="mt-3 space-y-3">
              {tasks.map((task, index) => (
                <li key={task.id}>
                  <label className="flex items-start gap-3 text-slate-800">
                    <input
                      type="checkbox"
                      checked={task.isDone}
                      onChange={(event) => onTask(task.id, event.target.checked)}
                      className="mt-1 size-4 shrink-0 accent-teal-700"
                    />
                    <span className="min-w-0 break-words">
                      <span className={task.isDone ? 'text-slate-500 line-through' : ''}>
                        {task.title}
                      </span>
                      {index === tasks.length - 1 && (
                        <span className="mt-1 block text-sm text-slate-600">
                          {skill.projectDescription}
                        </span>
                      )}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h5 className={headingClass}>Learning resources</h5>
            <ul className="mt-3 space-y-2">
              {skill.resources.map(({ title, provider, url }) => (
                <li key={url}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium break-words text-teal-700 underline"
                  >
                    {title}
                    <ExternalLink aria-hidden="true" className="ml-1 inline size-3.5" />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>{' '}
                  <span className="text-sm text-slate-600">{provider}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </li>
  );
}
