import { EmptyText } from './Card.jsx';

// entries: [{ heading, meta, body }], where meta is a list that may have blanks
export default function EntryList({ entries, emptyText }) {
  if (entries.length === 0) return <EmptyText>{emptyText}</EmptyText>;

  return (
    <ul className="space-y-4">
      {entries.map(({ heading, meta, body }, index) => {
        const details = meta.filter(Boolean).join(', ');
        return (
          <li key={index} className="break-words">
            <h3 className="font-medium text-slate-900">{heading || 'Untitled'}</h3>
            {details && <p className="text-sm text-slate-600">{details}</p>}
            {body && <p className="mt-1 text-slate-700">{body}</p>}
          </li>
        );
      })}
    </ul>
  );
}
