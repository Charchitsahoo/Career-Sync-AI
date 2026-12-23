import ScoreBar from './ScoreBar.jsx';
import getScoreBand from './scoreBand.js';

const CATEGORIES = [
  ['technicalSkills', 'Technical skills'],
  ['experience', 'Experience'],
  ['projects', 'Projects'],
  ['education', 'Education'],
  ['structure', 'Resume structure'],
];

export default function ScoreOverview({ scores, summary }) {
  return (
    <section
      aria-labelledby="scores-heading"
      className="grid gap-8 rounded-lg border border-slate-200 p-6 md:grid-cols-2"
    >
      <div>
        <h2 id="scores-heading" className="font-semibold text-slate-900">
          Overall resume score
        </h2>
        <p className="mt-3 flex items-baseline gap-2">
          <span className="text-6xl font-bold tracking-tight text-slate-900">{scores.overall}</span>
          <span className="text-slate-600">out of 100</span>
        </p>
        <p className="mt-1 text-lg font-medium text-teal-800">{getScoreBand(scores.overall)}</p>
        <p className="mt-4 text-slate-700">{summary}</p>
        <p className="mt-4 text-sm text-slate-600">
          This is an AI-generated estimate to guide your edits. It is not an official ATS score.
        </p>
      </div>

      <div className="space-y-5">
        {CATEGORIES.map(([key, label]) => (
          <ScoreBar key={key} label={label} score={scores[key]} />
        ))}
        <p className="text-sm text-slate-600">
          Structure is judged from the text only, not the visual design.
        </p>
      </div>
    </section>
  );
}
