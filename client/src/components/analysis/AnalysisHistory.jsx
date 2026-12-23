import Card from './Card.jsx';
import ScoreTrend from './ScoreTrend.jsx';

export default function AnalysisHistory({ history, currentId, selectedId, onSelect }) {
  const hasTrend = history.length > 1;

  return (
    <Card title="Analysis history">
      <div className={hasTrend ? 'grid gap-6 md:grid-cols-2' : ''}>
        {hasTrend && <ScoreTrend history={history} />}
        <ul className="max-h-64 divide-y divide-slate-200 overflow-y-auto">
          {history.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                aria-current={item.id === selectedId}
                onClick={() => onSelect(item.id)}
                className={`flex w-full items-center justify-between gap-4 px-3 py-3 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-700 ${item.id === selectedId ? 'bg-teal-50' : 'hover:bg-slate-50'}`}
              >
                <span className="min-w-0">
                  <span className="block font-medium break-all text-slate-900">
                    {item.resumeName}
                  </span>
                  <span className="block text-sm text-slate-600">
                    {new Date(item.createdAt).toLocaleString(undefined, {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                    {item.id === currentId && ', current version'}
                  </span>
                </span>
                <span className="text-lg font-semibold text-slate-900 tabular-nums">
                  {item.overallScore}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
