import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { fetchJob, reviewMatch } from '../api/jobs.js';
import Card from '../components/analysis/Card.jsx';
import TrackJob from '../components/applications/TrackJob.jsx';
import MatchBadges from '../components/ats/MatchBadges.jsx';
import Button from '../components/Button.jsx';
import ApplyLink from '../components/jobs/ApplyLink.jsx';
import JobFacts from '../components/jobs/JobFacts.jsx';
import ListingStatus from '../components/jobs/ListingStatus.jsx';
import MatchReview from '../components/jobs/MatchReview.jsx';
import MatchScore from '../components/jobs/MatchScore.jsx';
import SaveButton from '../components/jobs/SaveButton.jsx';
import LoadStatus from '../components/LoadStatus.jsx';
import useLoad from '../hooks/useLoad.js';

function ReviewPanel({ jobId, resume, onReviewed }) {
  const [run, setRun] = useState({ busy: false, error: null });

  async function handleClick() {
    setRun({ busy: true, error: null });
    try {
      onReviewed(await reviewMatch(jobId, resume.id));
    } catch (error) {
      setRun({ busy: false, error: error.message });
    }
  }

  return (
    <section className="rounded-lg bg-slate-100 p-6">
      <h2 className="font-semibold text-slate-900">See why this job matches you</h2>
      <p className="mt-2 text-slate-700">
        The match above only counts skills. A detailed review also looks at your experience,
        projects and education.
      </p>
      <Button className="mt-5" disabled={run.busy} onClick={handleClick}>
        {run.busy ? 'Reviewing' : 'Review my match'}
      </Button>
      <p role="status" className="mt-3 text-sm text-slate-600">
        {run.busy
          ? 'Gemini is comparing your resume with this job. This can take up to a minute or so.'
          : 'Your resume text is sent to Google Gemini.'}
      </p>
      {run.error && (
        <p role="alert" className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
          {run.error}
        </p>
      )}
    </section>
  );
}

function JobContent({ data }) {
  const { job, resume } = data;
  const [match, setMatch] = useState(data.match);

  return (
    <div className="mt-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div className="min-w-0 flex-1 basis-72 space-y-2">
          <h1 className="text-3xl font-bold tracking-tight break-words text-slate-900">
            {job.title}
          </h1>
          <p className="text-lg break-words text-slate-800">{job.company}</p>
          <JobFacts job={job} />
          <ListingStatus job={job} />
          <p className="text-sm break-words text-slate-600">Source: {job.source}</p>
        </div>
        {match && <MatchScore match={match} />}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {job.isOpen && <ApplyLink job={job} />}
        <SaveButton job={job} />
        <TrackJob jobId={job.id} initial={data.application} />
        {resume && (
          <Link
            to={`/skill-gaps?jobId=${job.id}&resumeId=${resume.id}`}
            className="px-2 py-2 text-sm font-medium text-teal-700 underline"
          >
            Analyze skill gaps
          </Link>
        )}
      </div>

      {match ? (
        <Card title={`Skills compared with ${resume.originalName}`}>
          <div className="grid gap-6 md:grid-cols-2">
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
        </Card>
      ) : (
        <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
          <Link to="/resumes" className="font-medium underline">
            Upload a resume
          </Link>{' '}
          to see how well this job matches you.
        </p>
      )}

      {match?.type === 'quick' && (
        <ReviewPanel jobId={job.id} resume={resume} onReviewed={setMatch} />
      )}
      {match?.type === 'reviewed' && <MatchReview match={match} />}

      <Card title="Job description">
        <p className="break-words whitespace-pre-wrap text-slate-700">{job.description}</p>
      </Card>
    </div>
  );
}

export default function JobDetails() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const resumeId = params.get('resumeId') ?? undefined;
  const load = useCallback((signal) => fetchJob(id, resumeId, signal), [id, resumeId]);
  const { data, reload, ...state } = useLoad(load);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  // Going back keeps the filters. A page opened directly has no history.
  function handleBack(event) {
    if (window.history.state?.idx > 0) {
      event.preventDefault();
      navigate(-1);
    }
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <Link
        to="/jobs"
        onClick={handleBack}
        className="text-sm font-medium text-teal-700 underline"
      >
        Back to jobs
      </Link>
      {data ? (
        <JobContent key={data.job.id} data={data} />
      ) : (
        <LoadStatus {...state} onRetry={reload} loadingText="Loading job" />
      )}
    </main>
  );
}
