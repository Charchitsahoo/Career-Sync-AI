// tabs: [[value, label]]
export default function Tabs({ tabs, value, onChange }) {
  return (
    <div className="flex gap-6 overflow-x-auto border-b border-slate-200">
      {tabs.map(([tab, label]) => (
        <button
          key={tab}
          type="button"
          aria-pressed={tab === value}
          onClick={() => onChange(tab)}
          className={`border-b-2 px-1 pb-3 text-sm font-medium transition-colors ${tab === value ? 'border-teal-700 text-slate-900' : 'border-transparent text-slate-600 hover:text-slate-900'}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
