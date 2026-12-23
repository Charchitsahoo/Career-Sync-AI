import { lazy, Suspense } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import BoardView from '../components/applications/BoardView.jsx';
import ListView from '../components/applications/ListView.jsx';
import { buttonClass } from '../components/Button.jsx';
import Skeleton from '../components/Skeleton.jsx';
import Tabs from '../components/Tabs.jsx';

// Loaded on demand because the chart library is large.
const AnalyticsView = lazy(() => import('../components/applications/AnalyticsView.jsx'));

const VIEWS = { board: BoardView, list: ListView, analytics: AnalyticsView };
const TABS = [
  ['board', 'Board'],
  ['list', 'List'],
  ['analytics', 'Analytics'],
];

export default function Applications() {
  const [params, setParams] = useSearchParams();
  const view = Object.hasOwn(VIEWS, params.get('view')) ? params.get('view') : 'board';
  const View = VIEWS[view];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Application tracker</h1>
        <Link to="/applications/new" className={buttonClass}>
          Add application
        </Link>
      </div>
      <div className="mt-6 mb-6">
        <Tabs
          tabs={TABS}
          value={view}
          onChange={(next) => setParams({ view: next }, { replace: true })}
        />
      </div>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <View />
      </Suspense>
    </main>
  );
}
