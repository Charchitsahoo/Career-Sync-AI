import { Check, X } from 'lucide-react';
import { EmptyText } from '../analysis/Card.jsx';

const STYLES = {
  matching: [Check, 'bg-teal-50 text-teal-900'],
  missing: [X, 'bg-amber-50 text-amber-900'],
};

export default function MatchBadges({ title, items, kind, emptyText }) {
  const [Icon, style] = STYLES[kind];

  return (
    <div>
      <h3 className="text-sm font-medium text-slate-700">
        {title} ({items.length})
      </h3>
      <div className="mt-2">
        {items.length === 0 ? (
          <EmptyText>{emptyText}</EmptyText>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {items.map((item) => (
              <li
                key={item}
                className={`flex max-w-full items-center gap-1.5 rounded-md px-2.5 py-1 text-sm ${style}`}
              >
                <Icon aria-hidden="true" className="size-4 shrink-0" />
                <span className="min-w-0 break-words">{item}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
