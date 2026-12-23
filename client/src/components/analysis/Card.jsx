import { Link } from 'react-router-dom';

// action: an optional link in the corner, as { to, label }
export default function Card({ title, action, children, className = '' }) {
  return (
    <section className={`rounded-lg border border-slate-200 p-6 ${className}`}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-semibold text-slate-900">{title}</h2>
        {action && (
          <Link to={action.to} className="shrink-0 text-sm font-medium text-teal-700 underline">
            {action.label}
          </Link>
        )}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function EmptyText({ children }) {
  return <p className="text-sm text-slate-600">{children}</p>;
}
