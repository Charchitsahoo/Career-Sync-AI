import { Check, Minus } from 'lucide-react';
import { useInView } from 'motion/react';
import * as m from 'motion/react-m';
import { useRef } from 'react';
import Reveal, { EASE } from './Reveal.jsx';
import useCountUp from './useCountUp.js';

// [text before, the proof, text after, what the job asks for]
const PROOFS = [
  ['Built a booking app with ', 'React', ' for a college club', 'React'],
  ['Wrote the server in ', 'Node.js', ' and Express', 'Node.js'],
  ['Stored every booking in ', 'MongoDB', '', 'NoSQL databases'],
  [null, null, null, 'Docker'],
];

// Facts about the product. Keep them true when the product changes.
const FACTS = [
  { value: 5, text: 'areas scored in every resume analysis' },
  { value: 6, text: 'stages to track, from saved to offered' },
  { value: 100, unit: '%', text: 'of matched skills backed by words in your resume' },
  { value: 0, from: 9, text: 'uploaded files kept. Only the text is saved, and you can delete it.' },
];

function Proof({ proof: [before, quote, after, requirement], index }) {
  const isFound = Boolean(quote);
  const delay = 0.25 + index * 0.18;

  return (
    <m.li
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.6 }}
      className="grid items-center gap-2 py-4 sm:grid-cols-[1.35fr_minmax(3rem,0.5fr)_1.1fr] sm:gap-0 sm:py-3"
    >
      <p
        className={`rounded-xl border px-4 py-3 ${isFound ? 'border-white/10 bg-ink-900 text-mist' : 'border-dashed border-white/15 text-mist'}`}
      >
        {isFound ? (
          <>
            {before}
            <mark className="rounded bg-mint/20 px-1 font-semibold text-mint">{quote}</mark>
            {after}
          </>
        ) : (
          'Nothing in the resume shows this'
        )}
      </p>
      <span aria-hidden="true" className="relative hidden h-0.5 overflow-hidden sm:block">
        <m.span
          variants={{ hidden: { scaleX: 0 }, shown: { scaleX: 1 } }}
          transition={{ duration: 0.8, delay, ease: EASE }}
          className={`absolute inset-0 origin-left ${isFound ? 'bg-mint/40' : 'bg-[repeating-linear-gradient(90deg,var(--color-ember)_0_5px,transparent_5px_11px)] opacity-70'}`}
        />
        {isFound && (
          <span
            className="animate-travel beam absolute inset-y-0 left-0 w-1/3"
            style={{ animationDelay: `${index * 0.5}s` }}
          />
        )}
      </span>
      <m.p
        variants={{ hidden: { opacity: 0, x: 14 }, shown: { opacity: 1, x: 0 } }}
        transition={{ duration: 0.6, delay: delay + 0.35, ease: EASE }}
        className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${isFound ? 'border-mint/30 bg-mint/10' : 'border-ember/30 bg-ember/10'}`}
      >
        <span
          className={`grid size-6 shrink-0 place-items-center rounded-full text-ink-950 ${isFound ? 'bg-mint' : 'bg-ember'}`}
        >
          {isFound ? (
            <Check aria-hidden="true" className="size-3.5" strokeWidth={3} />
          ) : (
            <Minus aria-hidden="true" className="size-3.5" strokeWidth={3} />
          )}
        </span>
        <span className="min-w-0 flex-1 font-medium text-frost">{requirement}</span>
        <span className={`text-sm ${isFound ? 'text-mint' : 'text-ember'}`}>
          {isFound ? 'Matched' : 'Missing'}
        </span>
      </m.p>
    </m.li>
  );
}

function Fact({ value, from = 0, unit = '', text }) {
  const box = useRef(null);
  const isSeen = useInView(box, { once: true, amount: 0.6 });
  const count = useCountUp(value, { active: isSeen, from });

  return (
    <li ref={box} className="bg-ink-950 px-2 py-8 sm:px-8">
      <p className="display text-6xl sm:text-7xl">
        <span className="sr-only">
          {value}
          {unit}
        </span>
        <span aria-hidden="true" className="text-gradient">
          {count}
          {unit}
        </span>
      </p>
      <p className="mt-3 max-w-56 leading-relaxed text-pretty text-mist">{text}</p>
    </li>
  );
}

export default function Benefits() {
  return (
    <section id="benefits" aria-labelledby="benefits-title" className="relative py-24 sm:py-32">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(44rem_32rem_at_88%_24%,rgb(45_212_191/0.13),transparent_70%),radial-gradient(40rem_30rem_at_4%_60%,rgb(56_130_246/0.12),transparent_70%)]"
      />
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
          <Reveal>
            <h2 id="benefits-title" className="display text-4xl text-frost sm:text-5xl">
              Advice you can check for yourself.
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-mist">
              AI can be too generous. So a skill counts as matched only when words in your resume
              support it, and you can see which words they are.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-mist">
              If something is missing, we say so, and never suggest claiming a skill you don’t
              have.
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="mb-2 hidden justify-between text-sm font-medium text-mist sm:flex">
              <p>Your resume says</p>
              <p className="w-[37.3%]">The job asks for</p>
            </div>
            <ul className="divide-y divide-white/8 sm:divide-y-0">
              {PROOFS.map((proof, index) => (
                <Proof key={proof[3]} proof={proof} index={index} />
              ))}
            </ul>
            <p className="mt-4 text-sm text-mist">Example resume and job.</p>
          </Reveal>
        </div>

        <Reveal className="mt-24">
          <h3 className="text-lg font-semibold text-frost">The product in numbers</h3>
          <ul className="mt-5 grid gap-px overflow-hidden border-y border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {FACTS.map((fact) => (
              <Fact key={fact.text} {...fact} />
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
