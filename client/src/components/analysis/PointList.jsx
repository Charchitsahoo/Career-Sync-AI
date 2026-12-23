import { CircleAlert, CircleCheck, CircleDashed, Lightbulb } from 'lucide-react';
import { EmptyText } from './Card.jsx';

const ICONS = {
  strength: [CircleCheck, 'text-teal-700'],
  weakness: [CircleAlert, 'text-amber-700'],
  missing: [CircleDashed, 'text-slate-500'],
  advice: [Lightbulb, 'text-teal-700'],
};

export default function PointList({ items, kind, emptyText }) {
  if (items.length === 0) return <EmptyText>{emptyText}</EmptyText>;
  const [Icon, color] = ICONS[kind];

  return (
    <ul className="space-y-3">
      {items.map((item, index) => (
        <li key={index} className="flex gap-3 text-slate-800">
          <Icon aria-hidden="true" className={`mt-0.5 size-5 shrink-0 ${color}`} />
          <span className="min-w-0 break-words">{item}</span>
        </li>
      ))}
    </ul>
  );
}
