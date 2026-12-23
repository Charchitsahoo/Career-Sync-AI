import * as m from 'motion/react-m';

export const EASE = [0.22, 1, 0.36, 1];

// Fades and lifts its content once, when it scrolls into view.
export default function Reveal({ delay = 0, y = 28, className, children }) {
  return (
    <m.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.8, delay, ease: EASE }}
      className={className}
    >
      {children}
    </m.div>
  );
}
