import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import Card, { EmptyText } from '../analysis/Card.jsx';
import PointList from '../analysis/PointList.jsx';
import SuggestionList from '../analysis/SuggestionList.jsx';
import { buttonClass } from '../Button.jsx';
import { formatDate } from '../jobs/jobLabels.js';
import Skeleton from '../Skeleton.jsx';

// Loaded on demand because the chart library is large.
const ScoreTrend = lazy(() => import('../analysis/ScoreTrend.jsx'));

const SHOWN = 3;
const RANK = ['high', 'medium', 'low'];
const headingClass = 'text-sm font-medium text-slate-700';

function History({ history }) {
  return (
    <div>
      <h3 className={headingClass}>Recent analyses</h3>
      <div className={history.length > 1 ? 'mt-3 grid gap-6 md:grid-cols-2' : 'mt-3'}>
        {history.length > 1 && (
          <Suspense fallback={<Skeleton className="h-56" />}>
            <ScoreTrend history={history} />
          </Suspense>
        )}
        <ul className="divide-y divide-slate-200">
          {history.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-4 py-2.5">
              <div className="min-w-0">
                <Link
                  to={`/resumes/${item.resumeId}/analysis?analysisId=${item.id}`}
                  className="block truncate font-medium text-teal-700 underline"
                >
                  {item.resumeName}
                </Link>
                <p className="text-sm text-slate-600">{formatDate(item.createdAt)}</p>
              </div>
              <span className="font-semibold text-slate-900 tabular-nums">{item.overallScore}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function ResumeInsights({ resumes, analyses }) {
  const [resume] = resumes;
  const { history, insights } = analyses;
  const suggestions = [...(insights?.suggestions ?? [])]
    .sort((a, b) => RANK.indexOf(a.priority) - RANK.indexOf(b.priority))
    .slice(0, SHOWN);

  return (
    <Card title="Resume insights" action={{ to: '/resumes', label: 'All resumes' }}>
      {resume ? (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="font-medium break-all text-slate-900">{resume.originalName}</p>
            <p className="text-sm text-slate-600">
              Latest of {resumes.length} {resumes.length === 1 ? 'resume' : 'resumes'}, uploaded{' '}
              {formatDate(resume.uploadedAt)}
            </p>
          </div>
          <Link to={`/resumes/${resume.id}/analysis`} className={buttonClass}>
            Open analysis
          </Link>
        </div>
      ) : (
        <EmptyText>Upload a resume to see its score, strengths and weaknesses here.</EmptyText>
      )}

      {resume && !insights && (
        <p className="mt-4 text-sm text-slate-600">
          Not analyzed yet. Open the analysis to get a score and suggestions.
        </p>
      )}

      {insights && (
        <div className="mt-6 space-y-6 border-t border-slate-200 pt-6">
          <p className="text-sm break-words text-slate-600">
            From the latest analysis, of {history[0].resumeName}
          </p>
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <h3 className={`${headingClass} mb-3`}>Strengths</h3>
              <PointList
                items={insights.strengths.slice(0, SHOWN)}
                kind="strength"
                emptyText="None identified."
              />
            </div>
            <div>
              <h3 className={`${headingClass} mb-3`}>Weaknesses</h3>
              <PointList
                items={insights.weaknesses.slice(0, SHOWN)}
                kind="weakness"
                emptyText="None identified."
              />
            </div>
          </div>
          <div>
            <h3 className={`${headingClass} mb-3`}>Improve next</h3>
            <SuggestionList suggestions={suggestions} />
          </div>
          <History history={history} />
        </div>
      )}
    </Card>
  );
}
