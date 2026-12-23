import { Check, GraduationCap, Lightbulb } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { useState } from 'react';
import getScoreBand from '../analysis/scoreBand.js';
import MatchBadges from '../ats/MatchBadges.jsx';
import PreviewWindow from './PreviewWindow.jsx';
import { JOBS, RESUME } from './sampleData.js';
import useCountUp from './useCountUp.js';

const RADIUS = 52;
const LENGTH = 2 * Math.PI * RADIUS;

function MatchRing({ score }) {
  return (
    <div className="relative size-26 shrink-0">
      <svg viewBox="0 0 120 120" aria-hidden="true" fill="none" className="size-full -rotate-90">
        <circle cx="60" cy="60" r={RADIUS} strokeWidth="10" className="stroke-teal-100" />
        <circle
          cx="60"
          cy="60"
          r={RADIUS}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${(score / 100) * LENGTH} ${LENGTH}`}
          className="stroke-teal-700"
        />
      </svg>
      <p className="absolute inset-0 grid place-content-center text-center leading-tight">
        <span className="text-2xl font-bold tabular-nums">{score}%</span>
        <span className="text-xs text-slate-600">match</span>
      </p>
    </div>
  );
}

function ResumeScore() {
  const overall = useCountUp(RESUME.overall);

  return (
    <div className="rounded-lg border border-slate-200 p-4">
      <p className="text-sm font-semibold">Resume score</p>
      <p className="mt-1.5 flex items-baseline gap-2">
        <span className="text-4xl font-bold tracking-tight tabular-nums">{overall}</span>
        <span className="text-sm font-medium text-teal-800">{getScoreBand(RESUME.overall)}</span>
      </p>
      <ul className="mt-3 space-y-2.5">
        {RESUME.scores.slice(0, 3).map(([label, score], index) => (
          <li key={label} className="text-xs">
            <span className="flex justify-between gap-2 text-slate-600">
              {label}
              <span className="font-semibold text-slate-900 tabular-nums">{score}</span>
            </span>
            <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-teal-100">
              <m.span
                initial={{ scaleX: 0 }}
                animate={{ scaleX: score / 100 }}
                transition={{ duration: 1.1, delay: 0.7 + index * 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="block h-full origin-left rounded-full bg-teal-700"
              />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FloatingNote({ icon: Icon, tone, label, value, className }) {
  return (
    <div aria-hidden="true" className={`absolute hidden lg:block ${className}`}>
      <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-ink-800/80 py-2.5 pr-4 pl-2.5 shadow-2xl shadow-black/60 backdrop-blur-xl">
        <span className={`grid size-9 place-items-center rounded-xl ${tone}`}>
          <Icon className="size-4.5" />
        </span>
        <span className="text-sm leading-snug">
          <span className="block text-mist">{label}</span>
          <span className="block font-semibold text-frost">{value}</span>
        </span>
      </div>
    </div>
  );
}

// Visitors can pick a job and see the match, the gaps and the advice change.
export default function HeroPreview() {
  const [selected, setSelected] = useState(0);
  const job = JOBS[selected];
  const score = useCountUp(job.score);
  const total = job.matching.length + job.missing.length;

  return (
    <div role="group" aria-label="Product preview with sample data" className="relative">
      <h2 className="sr-only">Product preview</h2>
      <PreviewWindow screen="overview" title="Overview">
        <div className="grid gap-3 p-3 sm:grid-cols-[1fr_1.3fr] sm:gap-4 sm:p-5">
          <ResumeScore />

          <div className="rounded-lg border border-slate-200 p-4">
            <p className="text-sm font-semibold">Recommended jobs</p>
            <p className="text-xs text-slate-600">Pick one to compare it with the resume.</p>
            <ul className="mt-2.5 space-y-1">
              {JOBS.map(({ title, place, score: match }, index) => (
                <li key={title}>
                  <button
                    type="button"
                    aria-pressed={index === selected}
                    onClick={() => setSelected(index)}
                    className={`flex w-full items-center justify-between gap-3 rounded-md px-2.5 py-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-teal-700 ${index === selected ? 'bg-teal-50' : 'hover:bg-slate-100'}`}
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{title}</span>
                      <span className="block truncate text-xs text-slate-600">{place}</span>
                    </span>
                    <span className="text-sm font-semibold tabular-nums">{match}%</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div
            aria-live="polite"
            className="flex flex-col gap-4 rounded-lg border border-slate-200 p-4 sm:col-span-2 sm:min-h-46 sm:flex-row sm:items-center sm:gap-6"
          >
            <MatchRing score={score} />
            <AnimatePresence mode="wait" initial={false}>
              <m.div
                key={job.title}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.22 }}
                className="min-w-0 flex-1 space-y-3 [&_li]:px-2 [&_li]:py-0.5 [&_li]:text-xs"
              >
                <MatchBadges title="Matching skills" items={job.matching} kind="matching" />
                <MatchBadges title="Missing skills" items={job.missing} kind="missing" />
              </m.div>
            </AnimatePresence>
          </div>

          <p className="flex gap-3 rounded-lg bg-teal-50 p-3.5 text-sm text-teal-950 sm:col-span-2 sm:min-h-17">
            <Lightbulb aria-hidden="true" className="mt-0.5 size-4.5 shrink-0 text-teal-700" />
            <span>
              <span className="font-semibold">Next step: </span>
              {job.tip}
            </span>
          </p>
        </div>
      </PreviewWindow>

      <FloatingNote
        icon={GraduationCap}
        tone="bg-ember/15 text-ember"
        label="Skill gap to close"
        value={job.missing[0]}
        className="animate-float -top-11 -right-5"
      />
      <FloatingNote
        icon={Check}
        tone="bg-mint/15 text-mint"
        label="Skills found in resume"
        value={`${job.matching.length} of ${total}`}
        className="animate-float -bottom-11 -left-9 [animation-delay:-3.5s]"
      />
    </div>
  );
}
