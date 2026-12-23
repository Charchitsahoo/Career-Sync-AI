import * as m from 'motion/react-m';
import {
  GapIcon,
  GaugeIcon,
  MatchIcon,
  ResumeIcon,
  RewriteIcon,
  RouteIcon,
} from './FeatureIcons.jsx';
import Reveal, { EASE } from './Reveal.jsx';
import { JOBS, RESUME } from './sampleData.js';
import SpotlightCard from './SpotlightCard.jsx';

const SMALL = [
  [
    GaugeIcon,
    'ATS Compatibility Score',
    'Paste a job description and see which of its keywords your resume covers or leaves out.',
  ],
  [
    GapIcon,
    'Skill Gap Analysis',
    'Compare yourself with a role and learn which missing skills matter most.',
  ],
  [
    RouteIcon,
    'AI Career Recommendations',
    'Turn your gaps into a learning roadmap with topics, projects and progress.',
  ],
  [
    RewriteIcon,
    'Resume Improvement Suggestions',
    'Get specific edits, sorted by priority, so you know what to fix first.',
  ],
];

// A resume being read: a light passes over it while its sections get scores.
function ScanVisual() {
  return (
    <div aria-hidden="true" className="relative h-60 overflow-hidden sm:h-64">
      <div className="absolute inset-x-6 top-4 bottom-0 rounded-t-xl border border-b-0 border-white/12 bg-ink-800/80 p-5 sm:inset-x-8">
        <div className="h-2.5 w-28 rounded-full bg-frost/70" />
        <div className="mt-2 h-1.5 w-44 rounded-full bg-white/15" />
        <ul className="mt-6 space-y-5">
          {RESUME.scores.slice(0, 3).map(([label, score], index) => (
            <li key={label} className="flex items-center gap-5">
              <span className="min-w-0 flex-1 space-y-2">
                <span className="block h-1.5 rounded-full bg-white/18" />
                <span className="block h-1.5 w-3/4 rounded-full bg-white/10" />
              </span>
              <m.span
                initial={{ opacity: 0, x: 16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.4 + index * 0.18, ease: EASE }}
                className="flex w-40 items-center justify-between rounded-lg border border-mint/25 bg-mint/10 px-3 py-1.5 text-xs text-frost sm:w-44 sm:text-sm"
              >
                {label}
                <span className="font-semibold text-mint">{score}</span>
              </m.span>
            </li>
          ))}
        </ul>
      </div>
      <div className="animate-scan absolute inset-x-2 inset-y-0 motion-reduce:translate-y-1/2 sm:inset-x-4">
        <div className="beam h-0.5" />
        <div className="h-10 bg-linear-to-b from-mint/12 to-transparent" />
      </div>
    </div>
  );
}

function JobsVisual() {
  return (
    <ul aria-hidden="true" className="h-60 space-y-3 px-6 pt-4 sm:h-64 sm:px-8">
      {JOBS.map(({ title, place, score }, index) => (
        <m.li
          key={title}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 + index * 0.14, ease: EASE }}
          className="rounded-xl border border-white/12 bg-ink-800/80 px-4 py-2.5"
        >
          <span className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate font-medium text-frost">
              {title}
              <span className="ml-2 hidden font-normal text-mist sm:inline">{place}</span>
            </span>
            <span className="font-semibold text-mint">{score}%</span>
          </span>
          <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-white/10">
            <m.span
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: score / 100 }}
              viewport={{ once: true }}
              transition={{ duration: 1.1, delay: 0.4 + index * 0.14, ease: EASE }}
              className="block h-full origin-left rounded-full bg-linear-to-r from-mint to-ice"
            />
          </span>
        </m.li>
      ))}
    </ul>
  );
}

function LargeCard({ icon: Icon, title, text, children }) {
  return (
    <SpotlightCard className="flex flex-col overflow-hidden">
      <div className="flex gap-5 p-6 sm:p-8">
        <div className="shrink-0">
          <Icon />
        </div>
        <div>
          <h3 className="text-xl font-semibold tracking-tight text-frost">{title}</h3>
          <p className="mt-2 max-w-md leading-relaxed text-pretty text-mist">{text}</p>
        </div>
      </div>
      <div className="mt-auto">{children}</div>
    </SpotlightCard>
  );
}

export default function Features() {
  return (
    <section
      id="features"
      aria-labelledby="features-title"
      className="relative mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32"
    >
      <div
        aria-hidden="true"
        className="absolute -inset-x-40 inset-y-0 -z-10 bg-[radial-gradient(46rem_34rem_at_16%_46%,rgb(56_130_246/0.15),transparent_70%),radial-gradient(40rem_30rem_at_86%_66%,rgb(45_212_191/0.12),transparent_70%)]"
      />
      <Reveal className="max-w-3xl">
        <h2 id="features-title" className="display text-4xl text-frost sm:text-5xl lg:text-6xl">
          Everything between your resume and the job.
        </h2>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-pretty text-mist">
          Six tools that all work from the same resume, so you upload it once.
        </p>
      </Reveal>

      <div className="mt-14 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
        <Reveal>
          <LargeCard
            icon={ResumeIcon}
            title="AI Resume Analysis"
            text="Get a score in five areas, with the strengths and weak spots behind each number."
          >
            <ScanVisual />
          </LargeCard>
        </Reveal>
        <Reveal delay={0.1}>
          <LargeCard
            icon={MatchIcon}
            title="Intelligent Job Matching"
            text="See listings ranked by how well they fit the skills in your resume."
          >
            <JobsVisual />
          </LargeCard>
        </Reveal>
      </div>

      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:mt-5 lg:grid-cols-4 lg:gap-5">
        {SMALL.map(([Icon, title, text], index) => (
          <li key={title}>
            <Reveal delay={index * 0.08} className="h-full">
              <SpotlightCard className="p-6">
                <Icon />
                <h3 className="mt-6 text-lg leading-snug font-semibold tracking-tight text-balance text-frost">
                  {title}
                </h3>
                <p className="mt-2.5 leading-relaxed text-pretty text-mist">{text}</p>
              </SpotlightCard>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
