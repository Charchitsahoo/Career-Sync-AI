import { useState } from 'react';
import { createRoadmap } from '../../api/skillGaps.js';
import Button from '../Button.jsx';

// Shown until the roadmap exists.
export default function RoadmapPanel({ skillGap, onCreated }) {
  const [run, setRun] = useState({ busy: false, error: null });
  const hasGaps = skillGap.result.skills.some(({ status }) => status !== 'matched');

  async function handleClick() {
    setRun({ busy: true, error: null });
    try {
      onCreated(await createRoadmap(skillGap.id));
    } catch (error) {
      setRun({ busy: false, error: error.message });
    }
  }

  if (!hasGaps) {
    return (
      <p className="rounded-lg bg-slate-100 p-6 text-slate-800">
        Your resume matches every skill for this role, so there is nothing to plan.
      </p>
    );
  }

  return (
    <section className="rounded-lg bg-slate-100 p-6">
      <h2 className="font-semibold text-slate-900">Turn these gaps into a learning plan</h2>
      <p className="mt-2 text-slate-700">
        You get topics, a small project, trusted resources and a time estimate for your most
        important gaps. Your progress is saved as you go.
      </p>
      <Button className="mt-5" disabled={run.busy} onClick={handleClick}>
        {run.busy ? 'Creating your roadmap' : 'Create my roadmap'}
      </Button>
      <p role="status" className="mt-3 text-sm text-slate-600">
        {run.busy
          ? 'Gemini is planning your roadmap. This can take up to a minute or so.'
          : 'Your target role and skill assessments are sent to Google Gemini.'}
      </p>
      {run.error && (
        <p role="alert" className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
          {run.error}
        </p>
      )}
    </section>
  );
}
