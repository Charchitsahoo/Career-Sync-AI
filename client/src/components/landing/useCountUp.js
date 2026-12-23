import { animate, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { EASE } from './Reveal.jsx';

// Counts to `target`, and on to the next target when it changes.
export default function useCountUp(target, { active = true, from = 0 } = {}) {
  const isReduced = useReducedMotion();
  const latest = useRef(from);
  const [value, setValue] = useState(from);

  useEffect(() => {
    if (!active || isReduced) return undefined;
    const controls = animate(latest.current, target, {
      duration: 1.1,
      ease: EASE,
      onUpdate: (current) => {
        latest.current = current;
        setValue(Math.round(current));
      },
    });
    return () => controls.stop();
  }, [active, isReduced, target]);

  return isReduced ? target : value;
}
