import { Link } from 'react-router-dom';
import MatchBadges from '../ats/MatchBadges.jsx';
import ApplyLink from './ApplyLink.jsx';
import JobFacts from './JobFacts.jsx';
import ListingStatus from './ListingStatus.jsx';
import MatchScore from './MatchScore.jsx';
import SaveButton from './SaveButton.jsx';

export default function JobCard({ job, detailsPath, onSavedChange }) {
  const { match } = job;

  return (
    <li className="rounded-lg border border-slate-200 p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1 basis-64 space-y-1">
          <h2 className="text-lg font-semibold break-words text-slate-900">{job.title}</h2>
          <p className="break-words text-slate-800">{job.company}</p>
          <JobFacts job={job} />
          <ListingStatus job={job} />
        </div>
        {match && <MatchScore match={match} />}
      </div>

      {match && (
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <MatchBadges
            title="Matching skills"
            items={match.matchingSkills}
            kind="matching"
            emptyText="None found."
          />
          <MatchBadges
            title="Missing skills"
            items={match.missingSkills}
            kind="missing"
            emptyText="None missing."
          />
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {job.isOpen && <ApplyLink job={job} />}
        <SaveButton job={job} onChange={onSavedChange} />
        <Link
          to={detailsPath}
          aria-label={`View details of ${job.title} at ${job.company}`}
          className="px-2 py-2 text-sm font-medium text-teal-700 underline"
        >
          View details
        </Link>
      </div>
    </li>
  );
}
