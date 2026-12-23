import { ArrowRight } from 'lucide-react';
import { useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import ActionLink from './ActionLink.jsx';
import Arcs from './Arcs.jsx';
import HeroPreview from './HeroPreview.jsx';
import { EASE } from './Reveal.jsx';

const SPRING = { stiffness: 90, damping: 20 };

const rise = (delay) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease: EASE },
});

// One line of the headline, sliding up from behind an edge.
function Line({ delay, children }) {
  return (
    <span className="-mb-[0.14em] block overflow-hidden pb-[0.14em]">
      <m.span
        initial={{ y: '115%' }}
        animate={{ y: 0 }}
        transition={{ duration: 0.95, delay, ease: EASE }}
        className="block"
      >
        {children}
      </m.span>
    </span>
  );
}

export default function Hero({ isGuest }) {
  const isReduced = useReducedMotion();
  // Pointer position over the hero, from -0.5 to 0.5.
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-7, 3]), SPRING);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [4, -4]), SPRING);

  function followPointer(event) {
    if (isReduced || event.pointerType !== 'mouse') return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - left) / width - 0.5);
    y.set((event.clientY - top) / height - 0.5);
  }

  return (
    <section
      aria-labelledby="hero-title"
      onPointerMove={followPointer}
      className="relative isolate overflow-hidden pt-32 pb-24 sm:pt-40 lg:flex lg:min-h-[min(100svh,60rem)] lg:items-center lg:pt-32 lg:pb-20"
    >
      <div aria-hidden="true" className="aurora animate-drift absolute will-change-transform -inset-[10%] -z-10" />
      <Arcs className="top-1/2 left-1/2 -z-10 w-[72rem] -translate-1/2 lg:left-[76%]" />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-48 bg-linear-to-t from-ink-950 to-transparent"
      />

      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-16 px-5 sm:px-8 lg:grid-cols-[1fr_1.12fr] lg:gap-14">
        <div>
          <h1
            id="hero-title"
            className="display text-[clamp(2.9rem,11.5vw,4.4rem)] text-frost lg:text-[clamp(3.4rem,5.3vw,4.9rem)]"
          >
            <Line delay={0.05}>Your Career,</Line>{' '}
            <Line delay={0.15}>
              <span className="text-gradient">Optimized</span>
            </Line>{' '}
            <Line delay={0.25}>
              <span className="text-gradient">by AI.</span>
            </Line>
          </h1>
          <m.p {...rise(0.45)} className="mt-7 max-w-lg text-lg leading-relaxed text-pretty text-mist sm:text-xl">
            CareerSync AI analyzes your resume, matches it with jobs and shows you what to improve,
            so your next application is stronger than your last.
          </m.p>
          <m.div {...rise(0.58)} className="mt-9 flex flex-wrap gap-3">
            <ActionLink to={isGuest ? '/register' : '/dashboard'}>
              {isGuest ? 'Get Started for Free' : 'Go to dashboard'}
              <ArrowRight aria-hidden="true" className="size-4.5" />
            </ActionLink>
            <ActionLink href="#features" kind="quiet">
              Explore Features
            </ActionLink>
          </m.div>
          <m.p {...rise(0.7)} className="mt-7 max-w-md text-sm text-balance text-mist">
            Scores are AI-generated estimates, not scores from an employer’s ATS.
          </m.p>
        </div>

        <m.div
          initial={{ opacity: 0, y: 60, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.1, delay: 0.3, ease: EASE }}
          className="min-w-0 [perspective:1400px]"
        >
          <m.div style={{ rotateX, rotateY }} className="max-lg:transform-none!">
            <HeroPreview />
          </m.div>
        </m.div>
      </div>
    </section>
  );
}
