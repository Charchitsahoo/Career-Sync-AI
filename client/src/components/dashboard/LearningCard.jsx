import { Link } from 'react-router-dom';
import Card, { EmptyText } from '../analysis/Card.jsx';
import ProgressBar from '../ProgressBar.jsx';
import { getTargetName } from '../skillGap/skillGapLabels.js';

export default function LearningCard({ learning }) {
  const roadmap = learning?.roadmap;
  const action = { to: '/skill-gaps', label: 'Skill gaps' };

  if (!roadmap) {
    return (
      <Card title="Skill development" action={action}>
        {learning ? (
          <EmptyText>
            You analyzed {getTargetName(learning)}.{' '}
            <Link
              to={`/skill-gaps/${learning.id}?view=roadmap`}
              className="font-medium text-teal-700 underline"
            >
              Create a learning roadmap
            </Link>
          </EmptyText>
        ) : (
          <EmptyText>Analyze your skill gaps for a role to get a learning roadmap.</EmptyText>
        )}
      </Card>
    );
  }

  const { skills, progress, currentSkill, currentTasks } = roadmap;
  const counts = [
    ['Skills to learn', skills.total],
    ['Completed', skills.completed],
    ['In progress', skills.inProgress],
    ['Remaining', skills.remaining],
  ];

  return (
    <Card title="Skill development" action={action}>
      <ProgressBar
        label={getTargetName(learning)}
        percentage={progress.percentage}
        detail={`${progress.percentage}%`}
      />
      <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
        {counts.map(([label, count]) => (
          <div key={label} className="flex justify-between gap-2">
            <dt className="text-slate-600">{label}</dt>
            <dd className="font-semibold text-slate-900 tabular-nums">{count}</dd>
          </div>
        ))}
      </dl>
      {currentTasks.length > 0 ? (
        <>
          <h3 className="mt-6 text-sm font-medium break-words text-slate-700">
            Next in {currentSkill}
          </h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-800">
            {currentTasks.map(({ id, title }) => (
              <li key={id} className="break-words">
                {title}
              </li>
            ))}
          </ul>
          <Link
            to={`/skill-gaps/${learning.id}?view=roadmap`}
            className="mt-4 inline-block text-sm font-medium text-teal-700 underline"
          >
            Continue learning
          </Link>
        </>
      ) : (
        <p className="mt-6 text-sm text-slate-700">You finished every task in this roadmap.</p>
      )}
    </Card>
  );
}
