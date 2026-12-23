import { Link } from 'react-router-dom';
import Card, { EmptyText } from '../analysis/Card.jsx';
import { formatDateTime, STATUS_LABELS } from '../applications/applicationLabels.js';

export default function PipelineCard({ applications }) {
  const { total, byStatus, upcomingInterviews } = applications;
  const highest = Math.max(1, ...byStatus.map(({ count }) => count));

  return (
    <Card title="Applications" action={{ to: '/applications', label: 'Open tracker' }}>
      {total === 0 ? (
        <EmptyText>
          Nothing tracked yet.{' '}
          <Link to="/applications/new" className="font-medium text-teal-700 underline">
            Add your first application
          </Link>
        </EmptyText>
      ) : (
        <ul className="space-y-2.5">
          {byStatus.map(({ status, count }) => (
            <li key={status} className="grid grid-cols-[6rem_1fr_2rem] items-center gap-3 text-sm">
              <span className="text-slate-700">{STATUS_LABELS[status]}</span>
              <span aria-hidden="true" className="h-2 rounded-full bg-slate-100">
                <span
                  className="block h-full rounded-full bg-teal-700"
                  style={{ width: `${(count / highest) * 100}%` }}
                />
              </span>
              <span className="text-right font-semibold text-slate-900 tabular-nums">{count}</span>
            </li>
          ))}
        </ul>
      )}
      {upcomingInterviews.length > 0 && (
        <div className="mt-6 border-t border-slate-200 pt-4">
          <h3 className="text-sm font-medium text-slate-700">Upcoming interviews</h3>
          <ul className="mt-3 space-y-3">
            {upcomingInterviews.map(({ id, title, company, interviewAt }) => (
              <li key={id}>
                <Link
                  to={`/applications/${id}`}
                  className="font-medium break-words text-teal-700 underline"
                >
                  {title} at {company}
                </Link>
                <p className="text-sm text-slate-600">{formatDateTime(interviewAt)}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
