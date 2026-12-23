import { useState } from 'react';
import { fetchApplicationStats } from '../../api/applications.js';
import useLoad from '../../hooks/useLoad.js';
import Card, { EmptyText } from '../analysis/Card.jsx';
import LoadStatus from '../LoadStatus.jsx';
import Skeleton from '../Skeleton.jsx';
import Tabs from '../Tabs.jsx';
import { STATUS_LABELS } from './applicationLabels.js';
import CountChart from './CountChart.jsx';
import EmptyTracker from './EmptyTracker.jsx';
import { groupByPeriod } from './timeBuckets.js';

function Figure({ label, value, detail }) {
  return (
    <div className="rounded-lg border border-slate-200 p-5">
      <dt className="text-sm font-medium text-slate-600">{label}</dt>
      <dd className="mt-2 text-3xl font-bold text-slate-900 tabular-nums">{value}</dd>
      <dd className="mt-1 text-sm text-slate-600">{detail}</dd>
    </div>
  );
}

function ActivityChart({ days }) {
  const [period, setPeriod] = useState('week');
  const data = groupByPeriod(days, period);
  const hasData = data.some(({ count }) => count > 0);

  return (
    <Card title="Applications sent over time">
      <Tabs
        tabs={[
          ['week', 'Last 8 weeks'],
          ['month', 'Last 6 months'],
        ]}
        value={period}
        onChange={setPeriod}
      />
      <div className="mt-5">
        {hasData ? (
          <CountChart data={data} layout="columns" title="Applications sent over time" />
        ) : (
          <EmptyText>No applications were sent in this period.</EmptyText>
        )}
      </div>
      {period === 'week' && hasData && (
        <p className="mt-2 text-sm text-slate-600">Each date is the Monday of that week.</p>
      )}
    </Card>
  );
}

export default function AnalyticsView() {
  const { data: stats, reload, ...state } = useLoad(fetchApplicationStats);

  if (state.status === 'loading') return <Skeleton className="h-96" />;
  if (!stats) return <LoadStatus {...state} onRetry={reload} />;
  if (stats.total === 0) return <EmptyTracker />;

  const showRate = (rate) => (rate === null ? 'None yet' : `${rate}%`);

  return (
    <div className="space-y-6">
      <dl className="grid gap-4 sm:grid-cols-3">
        <Figure
          label="Applications sent"
          value={stats.sent}
          detail={`${stats.total} in your tracker`}
        />
        <Figure
          label="Interview rate"
          value={showRate(stats.interviewRate)}
          detail={`${stats.interviews} of ${stats.sent} reached an interview or offer`}
        />
        <Figure
          label="Offer rate"
          value={showRate(stats.offerRate)}
          detail={`${stats.offers} of ${stats.sent} led to an offer`}
        />
      </dl>

      <ActivityChart days={stats.sentByDay} />

      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Applications by status">
          <CountChart
            title="Applications by status"
            data={stats.byStatus.map(({ status, count }) => ({
              label: STATUS_LABELS[status],
              count,
            }))}
          />
        </Card>
        <Card title="Most targeted roles">
          <CountChart
            title="Most targeted roles"
            data={stats.topRoles.map(({ role, count }) => ({ label: role, count }))}
          />
        </Card>
      </div>
    </div>
  );
}
