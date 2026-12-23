import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { fetchSkillGap } from '../api/skillGaps.js';
import AppHeader from '../components/AppHeader.jsx';
import { formatDate, LEVELS } from '../components/jobs/jobLabels.js';
import LoadStatus from '../components/LoadStatus.jsx';
import GapReport from '../components/skillGap/GapReport.jsx';
import Roadmap from '../components/skillGap/Roadmap.jsx';
import RoadmapPanel from '../components/skillGap/RoadmapPanel.jsx';
import { getTargetName } from '../components/skillGap/skillGapLabels.js';
import useLoad from '../hooks/useLoad.js';

const tabClass = (active) =>
  `border-b-2 px-1 pb-3 text-sm font-medium ${active ? 'border-teal-700 text-slate-900' : 'border-transparent text-slate-600 hover:text-slate-900'}`;

function SkillGapContent({ initial }) {
  const [skillGap, setSkillGap] = useState(initial);
  const [params, setParams] = useSearchParams();
  const isRoadmap = params.get('view') === 'roadmap';

  const show = (view) => setParams(view ? { view } : {}, { replace: true });

  function handleCreated(updated) {
    setSkillGap(updated);
    show('roadmap');
    window.scrollTo({ top: 0 });
  }

  return (
    <>
      <h1 className="mt-6 text-3xl font-bold tracking-tight break-words text-slate-900">
        {getTargetName(skillGap)}
      </h1>
      <p className="mt-2 break-words text-slate-600">
        {LEVELS[skillGap.experienceLevel]}. Compared with {skillGap.resumeName} on{' '}
        {formatDate(skillGap.createdAt)}.{' '}
        {skillGap.jobId && (
          <Link to={`/jobs/${skillGap.jobId}`} className="font-medium text-teal-700 underline">
            View job
          </Link>
        )}
      </p>

      <div className="mt-6 mb-8 flex gap-6 border-b border-slate-200">
        <button
          type="button"
          aria-pressed={!isRoadmap}
          className={tabClass(!isRoadmap)}
          onClick={() => show('')}
        >
          Skill gaps
        </button>
        <button
          type="button"
          aria-pressed={isRoadmap}
          className={tabClass(isRoadmap)}
          onClick={() => show('roadmap')}
        >
          Learning roadmap
        </button>
      </div>

      {isRoadmap && skillGap.roadmap && <Roadmap skillGap={skillGap} onChange={setSkillGap} />}
      {!skillGap.roadmap && (
        <div className="mb-6">
          <RoadmapPanel skillGap={skillGap} onCreated={handleCreated} />
        </div>
      )}
      {!isRoadmap && <GapReport skillGap={skillGap} />}
    </>
  );
}

export default function SkillGap() {
  const { id } = useParams();
  const load = useCallback((signal) => fetchSkillGap(id, signal), [id]);
  const { data, reload, ...state } = useLoad(load);

  // Arriving from the form leaves the page scrolled down.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <Link to="/skill-gaps" className="text-sm font-medium text-teal-700 underline">
          Back to skill gap analysis
        </Link>
        {data ? (
          <SkillGapContent key={data.id} initial={data} />
        ) : (
          <LoadStatus {...state} onRetry={reload} loadingText="Loading analysis" />
        )}
      </main>
    </>
  );
}
