import { Link } from 'react-router-dom';
import { fetchDashboard } from '../api/dashboard.js';
import { buttonClass } from '../components/Button.jsx';
import ActivityCard from '../components/dashboard/ActivityCard.jsx';
import AtsSummary from '../components/dashboard/AtsSummary.jsx';
import DashboardSkeleton from '../components/dashboard/DashboardSkeleton.jsx';
import JobPicks from '../components/dashboard/JobPicks.jsx';
import LearningCard from '../components/dashboard/LearningCard.jsx';
import PipelineCard from '../components/dashboard/PipelineCard.jsx';
import ResumeInsights from '../components/dashboard/ResumeInsights.jsx';
import StatTiles from '../components/dashboard/StatTiles.jsx';
import LoadStatus from '../components/LoadStatus.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import useLoad from '../hooks/useLoad.js';

function DashboardContent({ data }) {
  return (
    <>
      {data.resumes.length === 0 && (
        <section className="mb-6 rounded-lg bg-slate-100 p-6">
          <h2 className="font-semibold text-slate-900">Start with your resume</h2>
          <p className="mt-2 text-slate-700">
            Upload it once, and you can score it, match it with jobs and find your skill gaps.
          </p>
          <Link to="/resumes" className={`${buttonClass} mt-4`}>
            Upload a resume
          </Link>
        </section>
      )}

      <StatTiles data={data} />

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-3">
        <div className="min-w-0 space-y-6 xl:col-span-2">
          <ResumeInsights resumes={data.resumes} analyses={data.analyses} />
          <JobPicks />
          <AtsSummary {...data.atsReports} />
        </div>
        <div className="min-w-0 space-y-6">
          <PipelineCard applications={data.applications} />
          <LearningCard learning={data.learning} />
          <ActivityCard activity={data.activity} />
        </div>
      </div>
    </>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { data, reload, ...state } = useLoad(fetchDashboard);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <h1 className="mb-8 text-3xl font-bold tracking-tight break-words text-slate-900">
        Welcome, {user.name}
      </h1>
      {state.status === 'loading' && <DashboardSkeleton />}
      {state.status === 'error' && <LoadStatus {...state} onRetry={reload} />}
      {data && <DashboardContent data={data} />}
    </main>
  );
}
