const DOT_STYLES = {
  ok: 'bg-teal-600',
  warning: 'bg-amber-500',
  error: 'bg-red-600',
  pending: 'bg-slate-300',
};

export default function StatusRow({ label, value, tone }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <dt className="text-slate-600">{label}</dt>
      <dd className="flex items-center gap-2 font-medium text-slate-900">
        <span aria-hidden="true" className={`size-2.5 rounded-full ${DOT_STYLES[tone]}`} />
        {value}
      </dd>
    </div>
  );
}
