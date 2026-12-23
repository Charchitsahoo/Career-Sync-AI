import { Briefcase, FileText, Upload } from 'lucide-react';
import { useScroll, useSpring, useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import { useRef } from 'react';
import Reveal from './Reveal.jsx';
import { JOBS } from './sampleData.js';

const panelClass =
  'relative h-52 overflow-hidden rounded-2xl border border-white/10 bg-ink-900 p-5 shadow-2xl shadow-black/40';

function UploadPanel() {
  return (
    <div className={panelClass}>
      <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-mint/40 bg-mint/5">
        <span className="animate-float flex items-center gap-3 rounded-xl border border-white/15 bg-ink-700 px-4 py-3 text-sm font-medium text-frost shadow-xl shadow-black/50">
          <FileText className="size-5 text-mint" />
          my-resume.pdf
        </span>
        <span className="mt-5 flex items-center gap-2 text-sm text-mist">
          <Upload className="size-4" />
          PDF or DOCX, up to 5 MB
        </span>
      </div>
    </div>
  );
}

function AnalyzePanel() {
  return (
    <div className={panelClass}>
      <div className="space-y-3.5 text-sm text-mist">
        <p>
          Built a booking app with <mark className="bg-mint/20 px-1 text-mint">React</mark> and{' '}
          <mark className="bg-mint/20 px-1 text-mint">Node.js</mark>
        </p>
        <p>
          Stored bookings in <mark className="bg-mint/20 px-1 text-mint">MongoDB</mark>
        </p>
        <p>
          Shared the code on <mark className="bg-mint/20 px-1 text-mint">Git</mark> with a team of
          three
        </p>
        <p>B.Tech in Computer Science</p>
      </div>
      <div className="animate-scan absolute inset-0 motion-reduce:translate-y-1/2">
        <div className="beam h-0.5" />
        <div className="h-12 bg-linear-to-b from-mint/15 to-transparent" />
      </div>
    </div>
  );
}

function DiscoverPanel() {
  return (
    <div className={panelClass}>
      <ul className="space-y-2.5">
        {JOBS.map(({ title, score }, index) => (
          <li
            key={title}
            className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm ${index === 0 ? 'border-mint/40 bg-mint/10 text-frost' : 'border-white/10 text-mist'}`}
          >
            <span
              className={`grid size-7 place-items-center rounded-full ${index === 0 ? 'bg-mint text-ink-950' : 'bg-white/10'}`}
            >
              <Briefcase className="size-3.5" />
            </span>
            <span className="min-w-0 flex-1 truncate font-medium">{title}</span>
            <span className="font-semibold">{score}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const STEPS = [
  [
    'Upload Your Resume',
    'Add a PDF or DOCX. We read the text and never keep the file itself.',
    UploadPanel,
  ],
  [
    'Let AI Analyze Your Profile',
    'Your skills, projects and experience are scored and checked against what jobs ask for.',
    AnalyzePanel,
  ],
  [
    'Discover Better Job Opportunities',
    'See your best matches first, close the gaps that matter and track every application.',
    DiscoverPanel,
  ],
];

function StepNumber({ progress, index }) {
  // Each number lights up when the line reaches it.
  const start = index / STEPS.length;
  const opacity = useTransform(progress, [start, start + 0.08], [0, 1]);

  return (
    <span className="relative grid size-12 shrink-0 place-items-center rounded-full border border-white/20 bg-ink-900 text-lg font-semibold text-mist">
      {index + 1}
      <m.span
        aria-hidden="true"
        style={{ opacity }}
        className="absolute -inset-px grid place-items-center rounded-full bg-mint text-ink-950 shadow-[0_0_30px_rgb(110_243_214/0.55)]"
      >
        {index + 1}
      </m.span>
    </span>
  );
}

export default function HowItWorks() {
  const list = useRef(null);
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 80%', 'end 65%'] });
  const progress = useSpring(scrollYProgress, { stiffness: 80, damping: 24 });

  return (
    <section id="how-it-works" aria-labelledby="steps-title" className="relative py-24 sm:py-32">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(60rem_30rem_at_50%_40%,rgb(56_130_246/0.1),transparent_70%)]"
      />
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="mx-auto max-w-3xl text-center">
          <h2 id="steps-title" className="display text-4xl text-frost sm:text-5xl lg:text-6xl">
            From resume to shortlist in three steps.
          </h2>
        </Reveal>

        <div className="relative mt-16">
          <div
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-6 w-px bg-white/12 lg:top-6 lg:right-[calc(100%/3-3rem)] lg:bottom-auto lg:left-6 lg:h-px lg:w-auto"
          >
            <m.div
              style={{ scaleY: progress }}
              className="h-full w-px origin-top bg-linear-to-b from-mint to-ice lg:hidden"
            />
            <m.div
              style={{ scaleX: progress }}
              className="hidden h-px origin-left bg-linear-to-r from-mint to-ice lg:block"
            />
          </div>

          <ol ref={list} className="grid grid-cols-1 gap-14 lg:grid-cols-3 lg:gap-8">
            {STEPS.map(([title, text, Panel], index) => (
              <li key={title} className="relative flex gap-5 lg:flex-col lg:gap-8">
                <StepNumber progress={progress} index={index} />
                <Reveal delay={index * 0.12} className="min-w-0 flex-1">
                  <div aria-hidden="true">
                    <Panel />
                  </div>
                  <h3 className="mt-6 text-xl font-semibold tracking-tight text-frost sm:text-2xl">
                    {title}
                  </h3>
                  <p className="mt-2.5 max-w-sm leading-relaxed text-pretty text-mist">{text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
