import { EmptyText } from './Card.jsx';

const PRIORITIES = [
  ['high', 'High priority', 'bg-red-50 text-red-800'],
  ['medium', 'Medium priority', 'bg-amber-50 text-amber-900'],
  ['low', 'Low priority', 'bg-slate-100 text-slate-700'],
];

export default function SuggestionList({ suggestions }) {
  if (suggestions.length === 0) return <EmptyText>No suggestions.</EmptyText>;

  return (
    <ol className="divide-y divide-slate-200">
      {PRIORITIES.flatMap(([priority, label, style]) =>
        suggestions
          .filter((suggestion) => suggestion.priority === priority)
          .map((suggestion, index) => (
            <li key={`${priority}-${index}`} className="py-4 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="font-medium break-words text-slate-900">{suggestion.area}</h3>
                <span className={`rounded px-2 py-0.5 text-xs font-medium ${style}`}>{label}</span>
              </div>
              <p className="mt-1.5 break-words text-slate-700">{suggestion.action}</p>
            </li>
          )),
      )}
    </ol>
  );
}
