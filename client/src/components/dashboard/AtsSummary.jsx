import { Link } from 'react-router-dom';
import Card, { EmptyText } from '../analysis/Card.jsx';
import MatchBadges from '../ats/MatchBadges.jsx';
import { formatDate } from '../jobs/jobLabels.js';

const SHOWN = 6;

export default function AtsSummary({ total, latest }) {
  return (
    <Card title="ATS compatibility" action={{ to: '/ats', label: 'ATS checker' }}>
      {latest ? (
        <>
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <Link
                to={`/ats/${latest.id}`}
                className="font-medium break-words text-teal-700 underline"
              >
                {latest.jobTitle || 'Untitled job'}
                {latest.company && ` at ${latest.company}`}
              </Link>
              <p className="text-sm text-slate-600">
                Latest of {total} {total === 1 ? 'report' : 'reports'},{' '}
                {formatDate(latest.createdAt)}
              </p>
            </div>
            <span className="text-2xl font-bold text-slate-900 tabular-nums">
              {latest.overallScore}
            </span>
          </div>
          <div className="mt-5">
            <MatchBadges
              title="Missing skills"
              items={latest.missingSkills.slice(0, SHOWN)}
              kind="missing"
              emptyText="None missing."
            />
          </div>
        </>
      ) : (
        <EmptyText>Compare your resume with a job description to see a score here.</EmptyText>
      )}
    </Card>
  );
}
