export default function Card({ title, children, className = '' }) {
  return (
    <section className={`rounded-lg border border-slate-200 p-6 ${className}`}>
      <h2 className="font-semibold text-slate-900">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function EmptyText({ children }) {
  return <p className="text-sm text-slate-600">{children}</p>;
}
