// Hand-drawn icons. Each one acts out its feature when its card is hovered.
const move = 'transition-transform duration-700 ease-out motion-reduce:transition-none';

function Frame({ children }) {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden="true"
      fill="none"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-14 stroke-mist"
    >
      {children}
    </svg>
  );
}

export function ResumeIcon() {
  return (
    <Frame>
      <path d="M12 6h16l8 8v28H12z" />
      <path d="M28 6v8h8" />
      <path d="M18 22h12M18 34h8" />
      <path
        d="M7 28h34"
        className={`stroke-mint ${move} -translate-y-1.5 group-hover:translate-y-2.5`}
      />
    </Frame>
  );
}

export function MatchIcon() {
  return (
    <Frame>
      <circle cx="17" cy="24" r="11" className={`${move} group-hover:translate-x-[3px]`} />
      <circle
        cx="31"
        cy="24"
        r="11"
        className={`stroke-mint ${move} group-hover:-translate-x-[3px]`}
      />
    </Frame>
  );
}

export function GaugeIcon() {
  return (
    <Frame>
      <path d="M8 34a17 17 0 1 1 32 0" />
      <path d="M13 28h2M24 15v2M35 28h-2" />
      <g className="origin-[24px_32px] -rotate-45 transition-transform duration-700 ease-out group-hover:rotate-45 motion-reduce:transition-none">
        <path d="M24 32V21" className="stroke-mint" />
      </g>
      <circle cx="24" cy="32" r="2.4" className="fill-ink-900 stroke-mint" />
    </Frame>
  );
}

export function GapIcon() {
  return (
    <Frame>
      <path d="M8 40h32" />
      <path d="M13 40V24M35 40V10" />
      <path d="M24 40V17" strokeDasharray="1 5" />
      <path
        d="M24 40V17"
        pathLength="1"
        strokeDasharray="1"
        className="stroke-mint transition-[stroke-dashoffset] duration-700 ease-out [stroke-dashoffset:0.62] group-hover:[stroke-dashoffset:0] motion-reduce:transition-none"
      />
    </Frame>
  );
}

export function RouteIcon() {
  return (
    <Frame>
      <circle cx="10" cy="38" r="4" />
      <path d="M14 38h14a7 7 0 0 0 0-14h-8a7 7 0 0 1 0-14h10" strokeDasharray="1 5" />
      <path
        d="M14 38h14a7 7 0 0 0 0-14h-8a7 7 0 0 1 0-14h10"
        pathLength="1"
        strokeDasharray="1"
        className="stroke-mint transition-[stroke-dashoffset] duration-1000 ease-out [stroke-dashoffset:0.65] group-hover:[stroke-dashoffset:0] motion-reduce:transition-none"
      />
      <path d="M36 16V5l7 3-7 3" className="stroke-mint" />
    </Frame>
  );
}

export function RewriteIcon() {
  return (
    <Frame>
      <path d="M7 12h20M7 22h13" />
      <path
        d="M7 32h11M7 41h22"
        className={`stroke-mint origin-[7px_36px] ${move} scale-x-60 group-hover:scale-x-100`}
      />
      <path
        d="m25 31 13-13 5 5-13 13-7 2z"
        className={`${move} group-hover:translate-x-0.5 group-hover:-translate-y-1`}
      />
    </Frame>
  );
}
