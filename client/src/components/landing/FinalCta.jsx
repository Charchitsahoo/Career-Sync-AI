import { ArrowRight } from 'lucide-react';
import ActionLink from './ActionLink.jsx';
import Arcs from './Arcs.jsx';
import Reveal from './Reveal.jsx';

export default function FinalCta({ isGuest }) {
  return (
    <section aria-labelledby="start-title" className="px-3 pb-6 sm:px-5">
      <div className="relative isolate mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-white/10 bg-ink-900 px-6 py-28 text-center sm:py-40">
        <div
          aria-hidden="true"
          className="animate-drift absolute will-change-transform -inset-[10%] -z-10 bg-[radial-gradient(50%_48%_at_50%_96%,rgb(45_212_191/0.48),transparent_72%),radial-gradient(46%_56%_at_16%_96%,rgb(56_130_246/0.42),transparent_72%),radial-gradient(46%_56%_at_84%_96%,rgb(110_180_255/0.32),transparent_72%)]"
        />
        <Arcs className="top-full left-1/2 -z-10 w-[92rem] max-w-none -translate-1/2 [mask-image:linear-gradient(90deg,#000_18%,transparent_34%,transparent_66%,#000_82%)]" />
        <Reveal>
          <h2
            id="start-title"
            className="display mx-auto max-w-4xl text-[clamp(2.6rem,8vw,5.5rem)] text-frost"
          >
            Your Next Opportunity <span className="text-gradient">Starts Here.</span>
          </h2>
          <p className="mx-auto mt-6 max-w-lg text-lg leading-relaxed text-balance text-mist sm:text-xl">
            Upload a resume and get your first score in minutes. It’s free.
          </p>
          <div className="mt-10">
            <ActionLink to={isGuest ? '/register' : '/dashboard'}>
              Start Your Career Journey
              <ArrowRight aria-hidden="true" className="size-4.5" />
            </ActionLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
