import { Link } from 'react-router-dom';
import { fetchJobs } from '../../api/jobs.js';
import useLoad from '../../hooks/useLoad.js';
import Card, { EmptyText } from '../analysis/Card.jsx';
import LoadStatus from '../LoadStatus.jsx';
import Skeleton from '../Skeleton.jsx';

const SHOWN = 4;
const load = (signal) => fetchJobs({}, signal);

// Uses the job recommendations API, and loads apart from the rest of the page.
export default function JobPicks() {
  const { data, reload, ...state } = useLoad(load);

  return (
    <Card title="Recommended jobs" action={{ to: '/jobs', label: 'All jobs' }}>
      {state.status === 'loading' && <Skeleton className="h-40" />}
      {state.status === 'error' && <LoadStatus {...state} onRetry={reload} />}
      {data?.jobs.length === 0 && <EmptyText>There are no job listings yet.</EmptyText>}
      {data?.jobs.length > 0 && (
        <ul className="-my-3 divide-y divide-slate-200">
          {data.jobs.slice(0, SHOWN).map((job) => (
            <li key={job.id} className="flex items-center justify-between gap-4 py-3">
              <div className="min-w-0">
                <Link
                  to={`/jobs/${job.id}`}
                  className="font-medium break-words text-teal-700 underline"
                >
                  {job.title}
                </Link>
                <p className="text-sm break-words text-slate-600">
                  {job.company}, {job.location}
                </p>
              </div>
              {job.match && (
                <p className="shrink-0 text-sm text-slate-600">
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {job.match.score}%
                  </span>{' '}
                  match
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
