import { useId } from 'react';

// Each ring: [radius, length as a share of the circle, start angle, width]
const LAYERS = [
  {
    seconds: 80,
    rings: [
      [150, 0.2, 0, 1.5],
      [285, 0.3, 150, 1.5],
      [440, 0.36, 290, 1.5],
    ],
  },
  {
    seconds: 110,
    isReversed: true,
    rings: [
      [215, 0.25, 74, 3],
      [360, 0.33, 222, 1.5],
    ],
  },
];

// Large score gauges, drawn as light. The same shape as the logo. A whole
// layer turns at once, because browsers can do that without redrawing it.
export default function Arcs({ className = '' }) {
  const gradient = useId();

  return (
    <div aria-hidden="true" className={`pointer-events-none absolute aspect-square ${className}`}>
      {LAYERS.map(({ seconds, isReversed, rings }, layer) => (
        <svg
          key={seconds}
          viewBox="0 0 1000 1000"
          fill="none"
          className="animate-turn absolute inset-0 size-full will-change-transform"
          style={{
            animationDuration: `${seconds}s`,
            animationDirection: isReversed ? 'reverse' : 'normal',
          }}
        >
          <defs>
            <linearGradient id={`${gradient}-${layer}`} x1="0" y1="1" x2="1" y2="0">
              <stop stopColor="#6ef3d6" stopOpacity="0" />
              <stop offset="0.55" stopColor="#6ef3d6" stopOpacity="0.55" />
              <stop offset="1" stopColor="#8fd0ff" stopOpacity="0.9" />
            </linearGradient>
          </defs>
          {rings.map(([radius, share, angle, width]) => {
            const length = 2 * Math.PI * radius;
            return (
              <g key={radius}>
                <circle cx="500" cy="500" r={radius} stroke="#a0c3eb" strokeOpacity="0.07" />
                <circle
                  cx="500"
                  cy="500"
                  r={radius}
                  stroke={`url(#${gradient}-${layer})`}
                  strokeWidth={width}
                  strokeLinecap="round"
                  strokeDasharray={`${length * share} ${length}`}
                  transform={`rotate(${angle} 500 500)`}
                />
              </g>
            );
          })}
        </svg>
      ))}
    </div>
  );
}
