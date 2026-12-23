import { AnimatePresence, useInView } from 'motion/react';
import * as m from 'motion/react-m';
import { useRef, useState } from 'react';
import PointList from '../analysis/PointList.jsx';
import ScoreBar from '../analysis/ScoreBar.jsx';
import getScoreBand from '../analysis/scoreBand.js';
import SuggestionList from '../analysis/SuggestionList.jsx';
import MatchBadges from '../ats/MatchBadges.jsx';
import ScoreRing from '../ats/ScoreRing.jsx';
import MatchScore from '../jobs/MatchScore.jsx';
import PriorityBadge from '../skillGap/PriorityBadge.jsx';
import SkillBreakdown from '../skillGap/SkillBreakdown.jsx';
import { MATCHES } from '../skillGap/skillGapLabels.js';
import PreviewWindow from './PreviewWindow.jsx';
import Reveal, { EASE } from './Reveal.jsx';
import { ATS, GAP, JOBS, PROJECT_ADVICE, RESUME, SUGGESTIONS } from './sampleData.js';
import useCountUp from './useCountUp.js';

// The screens below are made of the same parts as the real pages.
const useGrowth = () => useCountUp(100) / 100;

function ResumeScreen() {
  const growth = useGrowth();

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="font-semibold">Overall resume score</h3>
          <p className="mt-2 flex items-baseline gap-2">
            <span className="text-6xl font-bold tracking-tight tabular-nums">
              {Math.round(RESUME.overall * growth)}
            </span>
            <span className="text-slate-600">out of 100</span>
          </p>
          <p className="mt-1 text-lg font-medium text-teal-800">{getScoreBand(RESUME.overall)}</p>
          <p className="mt-3 text-slate-700">{RESUME.summary}</p>
        </div>
        <div className="space-y-4">
          {RESUME.scores.map(([label, score]) => (
            <ScoreBar key={label} label={label} score={Math.round(score * growth)} />
          ))}
        </div>
      </div>
      <div className="grid gap-6 border-t border-slate-200 pt-6 text-sm md:grid-cols-2">
        <PointList items={RESUME.strengths} kind="strength" />
        <PointList items={RESUME.weaknesses} kind="weakness" />
      </div>
    </div>
  );
}

function AtsScreen() {
  const growth = useGrowth();

  return (
    <div className="space-y-6">
      <div className="grid items-center gap-6 md:grid-cols-2">
        <div>
          <h3 className="font-semibold">ATS compatibility estimate</h3>
          <div className="mt-4 flex items-center gap-5">
            <ScoreRing
              score={Math.round(ATS.overall * growth)}
              label="ATS compatibility estimate"
            />
            <p className="text-lg font-medium text-teal-800">{getScoreBand(ATS.overall)}</p>
          </div>
        </div>
        <div className="space-y-4">
          {ATS.scores.map(([label, score]) => (
            <ScoreBar key={label} label={label} score={Math.round(score * growth)} />
          ))}
        </div>
      </div>
      <div className="grid gap-6 border-t border-slate-200 pt-6 md:grid-cols-2">
        <MatchBadges title="Matching technical skills" items={ATS.matching} kind="matching" />
        <MatchBadges title="Missing technical skills" items={ATS.missing} kind="missing" />
      </div>
    </div>
  );
}

function JobsScreen() {
  const growth = useGrowth();

  return (
    <ul className="space-y-4">
      {JOBS.slice(0, 2).map((job) => (
        <li key={job.title} className="rounded-lg border border-slate-200 p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold">{job.title}</h3>
              <p className="text-sm text-slate-600">{job.place}</p>
            </div>
            <MatchScore match={{ type: 'quick', score: Math.round(job.score * growth) }} />
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-[1.6fr_1fr]">
            <MatchBadges title="Matching skills" items={job.matching} kind="matching" />
            <MatchBadges title="Missing skills" items={job.missing} kind="missing" />
          </div>
        </li>
      ))}
    </ul>
  );
}

function GapScreen() {
  const growth = useGrowth();
  const gaps = GAP.skills.filter(({ priority }) => priority);

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-8">
        <ScoreRing
          score={Math.round(GAP.overall * growth)}
          unit="%"
          caption="compatible"
          label="Overall skill compatibility"
        />
        <div className="w-full min-w-0 flex-1">
          <h3 className="mb-4 font-semibold">Skills for a backend developer</h3>
          <SkillBreakdown skills={GAP.skills} />
        </div>
      </div>
      <ul className="divide-y divide-slate-200 border-t border-slate-200">
        {gaps.map(({ skill, status, priority }) => {
          const { icon: Icon, text, label } = MATCHES[status];
          return (
            <li key={skill} className="flex items-center gap-3 py-2.5">
              <Icon aria-hidden="true" className={`size-5 ${text}`} />
              <span className="flex-1 font-medium">{skill}</span>
              <span className="hidden text-sm text-slate-600 sm:inline">{label}</span>
              <PriorityBadge priority={priority} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SuggestionsScreen() {
  return (
    <div className="space-y-6">
      <SuggestionList suggestions={SUGGESTIONS} />
      <div className="border-t border-slate-200 pt-6">
        <h3 className="mb-4 font-semibold">Improve your project descriptions</h3>
        <PointList items={PROJECT_ADVICE} kind="advice" />
      </div>
    </div>
  );
}

const SCREENS = [
  ['resume', 'Resume analysis', 'One score, five areas and the reasons behind them.', ResumeScreen],
  ['ats', 'ATS score', 'Your resume next to one exact job description.', AtsScreen],
  ['jobs', 'Job matches', 'Listings ranked by the skills you already have.', JobsScreen],
  ['gaps', 'Skill gaps', 'What the role needs, and what to learn first.', GapScreen],
  ['suggestions', 'Improvements', 'Clear edits in the order that helps most.', SuggestionsScreen],
];

const STEPS = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

export default function Showcase() {
  const [selected, setSelected] = useState(0);
  const tabs = useRef([]);
  const panel = useRef(null);
  const isSeen = useInView(panel, { once: true, amount: 0.2 });
  const [name, title, , Screen] = SCREENS[selected];

  function handleKeyDown(event) {
    let next;
    if (STEPS[event.key]) {
      next = (selected + STEPS[event.key] + SCREENS.length) % SCREENS.length;
    } else if (event.key === 'Home') {
      next = 0;
    } else if (event.key === 'End') {
      next = SCREENS.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    setSelected(next);
    tabs.current[next].focus();
  }

  return (
    <section
      id="product"
      aria-labelledby="product-title"
      className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32"
    >
      <Reveal className="max-w-3xl">
        <h2 id="product-title" className="display text-4xl text-frost sm:text-5xl lg:text-6xl">
          See what you’ll see.
        </h2>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-mist">
          The app’s own interface, filled with sample data.
        </p>
      </Reveal>

      <div className="mt-12 grid grid-cols-1 gap-6 lg:mt-16 lg:grid-cols-[19rem_1fr] lg:gap-10">
        <div
          role="tablist"
          aria-label="Product screens"
          onKeyDown={handleKeyDown}
          className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:p-0"
        >
          {SCREENS.map(([id, label, text], index) => {
            const isSelected = index === selected;
            return (
              <button
                key={id}
                ref={(element) => {
                  tabs.current[index] = element;
                }}
                type="button"
                role="tab"
                id={`tab-${id}`}
                aria-selected={isSelected}
                aria-controls="product-panel"
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setSelected(index)}
                className={`relative shrink-0 rounded-full px-4 py-2.5 text-left transition-colors duration-300 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-mint lg:rounded-2xl lg:px-5 lg:py-4 ${isSelected ? 'bg-white/10 text-frost' : 'text-mist hover:bg-white/5 hover:text-frost'}`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute top-4 bottom-4 left-0 hidden w-0.5 rounded-full bg-mint transition-transform duration-500 lg:block ${isSelected ? 'scale-y-100' : 'scale-y-0'}`}
                />
                <span className="font-semibold lg:text-lg">{label}</span>
                <span className="mt-1 hidden text-sm leading-relaxed text-mist lg:block">
                  {text}
                </span>
              </button>
            );
          })}
        </div>

        <Reveal className="relative min-w-0">
          <div
            aria-hidden="true"
            className="absolute -inset-16 -z-10 bg-[radial-gradient(closest-side,rgb(45_212_191/0.2),transparent)]"
          />
          <div ref={panel} role="tabpanel" id="product-panel" aria-labelledby={`tab-${name}`}>
            <PreviewWindow screen={name === 'suggestions' ? 'resume' : name} title={title}>
              <div className="min-h-[28.5rem] p-4 sm:p-6">
                <AnimatePresence mode="wait" initial={false}>
                  {isSeen && (
                    <m.div
                      key={name}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.28, ease: EASE }}
                    >
                      <Screen />
                    </m.div>
                  )}
                </AnimatePresence>
              </div>
            </PreviewWindow>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
