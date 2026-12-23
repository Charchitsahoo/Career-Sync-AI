import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const TEAL = '#0f766e';
const formatDay = (value) =>
  new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

function TrendTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { overallScore, createdAt, resumeName } = payload[0].payload;

  return (
    <div className="max-w-60 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm">
      <p className="font-semibold text-slate-900">{overallScore} out of 100</p>
      <p className="break-words text-slate-600">{resumeName}</p>
      <p className="text-slate-600">{new Date(createdAt).toLocaleString()}</p>
    </div>
  );
}

// The history list next to it holds the same numbers as text.
export default function ScoreTrend({ history }) {
  const points = [...history].reverse();

  return (
    <div role="img" aria-label="Line chart of overall score for each analysis" className="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={points} margin={{ top: 12, right: 16, bottom: 0, left: -16 }}>
          <CartesianGrid vertical={false} stroke="#e2e8f0" />
          <XAxis
            dataKey="id"
            tickFormatter={(id) => formatDay(points.find((point) => point.id === id).createdAt)}
            tick={{ fill: '#475569', fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: '#cbd5e1' }}
            minTickGap={24}
            padding={{ left: 16, right: 16 }}
          />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            tick={{ fill: '#475569', fontSize: 12 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<TrendTooltip />} cursor={{ stroke: '#94a3b8' }} />
          <Line
            dataKey="overallScore"
            stroke={TEAL}
            strokeWidth={2}
            dot={{ r: 4, fill: TEAL, stroke: '#fff', strokeWidth: 2 }}
            activeDot={{ r: 6 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
