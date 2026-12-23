import { useId } from 'react';

// A "C" that is also a score gauge, with the needle pointing up.
export default function BrandMark({ className = 'size-8' }) {
  const gradient = useId();

  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" fill="none" className={className}>
      <defs>
        <linearGradient id={gradient} x1="4" y1="28" x2="28" y2="4" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6ef3d6" />
          <stop offset="1" stopColor="#8fd0ff" />
        </linearGradient>
      </defs>
      <g stroke={`url(#${gradient})`} strokeWidth="3.4" strokeLinecap="round">
        <path d="M27 14.2A11 11 0 1 1 17.8 5" />
        <path d="M16 16 25.4 6.6" />
      </g>
    </svg>
  );
}
