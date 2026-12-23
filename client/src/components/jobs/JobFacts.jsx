import { LEVELS, TYPES } from './jobLabels.js';

export default function JobFacts({ job }) {
  // An internship is both a level and a type: say it once.
  const facts = [job.location, TYPES[job.employmentType], LEVELS[job.experienceLevel], job.salary];

  return (
    <p className="text-sm break-words text-slate-600">
      {[...new Set(facts.filter(Boolean))].join(' | ')}
    </p>
  );
}
