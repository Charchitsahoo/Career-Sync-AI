import { useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { fetchJob, fetchJobs } from '../api/jobs.js';
import { fetchResumes } from '../api/resumes.js';
import { fetchSkillGaps } from '../api/skillGaps.js';
import AppHeader from '../components/AppHeader.jsx';
import { buttonClass } from '../components/Button.jsx';
import LoadStatus from '../components/LoadStatus.jsx';
import SkillGapForm from '../components/skillGap/SkillGapForm.jsx';
import SkillGapHistory from '../components/skillGap/SkillGapHistory.jsx';
import useLoad from '../hooks/useLoad.js';

// The best matches, plus the job the user came from.
async function loadChoices(jobId, resumeId, signal) {
  const [resumes, { jobs }, chosen] = await Promise.all([
    fetchResumes(signal),
    fetchJobs({ resumeId }, signal),
    jobId ? fetchJob(jobId, resumeId, signal) : null,
  ]);
  const others = jobs.filter(({ id }) => id !== jobId);
  return { resumes, jobs: chosen ? [chosen.job, ...others] : others };
}

export default function SkillGaps() {
  const [params] = useSearchParams();
  const jobId = params.get('jobId') ?? undefined;
  const resumeId = params.get('resumeId') ?? undefined;
  const load = useCallback((signal) => loadChoices(jobId, resumeId, signal), [jobId, resumeId]);
  const choices = useLoad(load);
  const skillGaps = useLoad(fetchSkillGaps);

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Skill gap analysis</h1>
        <p className="mt-2 text-slate-600">
          See which skills you have for a role, which need work, and how to learn them.
        </p>

        <div className="mt-8">
          {choices.status !== 'ready' ? (
            <LoadStatus {...choices} onRetry={choices.reload} loadingText="Loading your resumes" />
          ) : choices.data.resumes.length > 0 ? (
            <SkillGapForm
              key={`${jobId}-${resumeId}`}
              resumes={choices.data.resumes}
              jobs={choices.data.jobs}
              initialResumeId={resumeId}
              initialJobId={jobId}
            />
          ) : (
            <div className="rounded-lg bg-slate-100 p-6">
              <p className="text-slate-800">
                Upload a resume first, then come back to find your skill gaps.
              </p>
              <Link to="/dashboard" className={`${buttonClass} mt-4`}>
                Go to your resumes
              </Link>
            </div>
          )}
        </div>

        <h2 className="mt-12 mb-4 text-lg font-semibold text-slate-900">Your analyses</h2>
        {skillGaps.status !== 'ready' ? (
          <LoadStatus {...skillGaps} onRetry={skillGaps.reload} loadingText="Loading analyses" />
        ) : (
          <SkillGapHistory skillGaps={skillGaps.data} onDeleted={skillGaps.reload} />
        )}
      </main>
    </>
  );
}
