function trackPointer(event) {
  const card = event.currentTarget;
  const { left, top } = card.getBoundingClientRect();
  card.style.setProperty('--x', `${event.clientX - left}px`);
  card.style.setProperty('--y', `${event.clientY - top}px`);
}

export default function SpotlightCard({ className = '', children }) {
  return (
    <div
      onPointerMove={trackPointer}
      className={`spotlight group h-full transition-transform duration-500 ease-out hover:-translate-y-1.5 ${className}`}
    >
      {children}
    </div>
  );
}
