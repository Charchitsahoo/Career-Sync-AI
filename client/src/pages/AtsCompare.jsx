import { useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { fetchReport } from '../api/atsReports.js';
import LoadStatus from '../components/LoadStatus.jsx';
import { formatDate } from '../components/jobs/jobLabels.js';
import Skeleton from '../components/Skeleton.jsx';
import useLoad from '../hooks/useLoad.js';

const MAX_REPORTS = 3;

const SCORES = [
  ['overall', 'Overall'],
  ['keywords', 'Keywords'],
  ['technicalSkills', 'Technical skills'],
  ['experience', 'Experience'],
  ['education', 'Education'],
];

const LISTS = [
  ['Matching keywords', ({ matchingSkills, matchingKeywords }) => [...matchingSkills, ...matchingKeywords]],
  ['Missing skills', ({ missingSkills }) => missingSkills],
  ['Missing keywords', ({ missingKeywords }) => missingKeywords],
];

const cellClass = 'px-4 py-3 align-top';

function ComparisonTable({ reports }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200">
      <table className="w-full min-w-xl table-fixed text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50">
          <tr>
            <td className={`${cellClass} w-36`} />
            {reports.map((report) => (
              <th key={report.id} scope="col" className={`${cellClass} font-normal`}>
                <Link
                  to={`/ats/${report.id}`}
                  className="font-medium break-words text-teal-700 underline"
                >
                  {report.jobTitle || 'Untitled job'}
                  {report.company && ` at ${report.company}`}
                </Link>
                <span className="mt-1 block break-words text-slate-600">
                  {report.resumeName}, {formatDate(report.createdAt)}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {SCORES.map(([key, label]) => {
            const scores = reports.map(({ result }) => result.scores[key]);
            const best = Math.max(...scores.filter((score) => score !== null));
            const isTie = scores.every((score) => score === scores[0]);
            return (
              <tr key={key}>
                <th scope="row" className={`${cellClass} font-medium text-slate-900`}>
                  {label}
                </th>
                {scores.map((score, index) => (
                  <td key={reports[index].id} className={`${cellClass} text-slate-900`}>
                    {score === null ? (
                      <span className="text-slate-600">Not scored</span>
                    ) : (
                      <span className="text-base font-semibold tabular-nums">{score}</span>
                    )}
                    {!isTie && score === best && <span className="ml-2 text-teal-800">Highest</span>}
                  </td>
                ))}
              </tr>
            );
          })}
          {LISTS.map(([label, getItems]) => (
            <tr key={label}>
              <th scope="row" className={`${cellClass} font-medium text-slate-900`}>
                {label}
              </th>
              {reports.map((report) => (
                <td key={report.id} className={`${cellClass} break-words text-slate-700`}>
                  {getItems(report.result).join(', ') || 'None'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Comparison({ ids }) {
  const load = useCallback(
    (signal) => Promise.all(ids.split(',').map((id) => fetchReport(id, signal))),
    [ids],
  );
  const { data, reload, ...state } = useLoad(load);

  if (state.status === 'loading') return <Skeleton className="h-96" />;
  if (!data) return <LoadStatus {...state} onRetry={reload} />;
  return <ComparisonTable reports={data} />;
}

export default function AtsCompare() {
  const [params] = useSearchParams();
  const ids = [...new Set((params.get('ids') ?? '').split(',').filter(Boolean))].slice(0, MAX_REPORTS);

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <Link to="/ats" className="text-sm font-medium text-teal-700 underline">
        Back to ATS checker
      </Link>
      <h1 className="mt-6 text-3xl font-bold tracking-tight text-slate-900">Compare ATS reports</h1>
      <p className="mt-2 mb-8 text-slate-600">
        Scores are AI-generated estimates. They compare best when the job is the same.
      </p>
      {ids.length > 1 ? (
        <Comparison ids={ids.join(',')} />
      ) : (
        <p className="text-slate-700">Choose at least two reports in the ATS checker first.</p>
      )}
    </main>
  );
}
