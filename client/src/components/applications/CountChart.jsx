import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const TEAL = '#0f766e';
const TICK = { fill: '#475569', fontSize: 12 };
const ROW_HEIGHT = 40;

function CountTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { label, count } = payload[0].payload;
  return (
    <div className="max-w-60 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm">
      <p className="break-words text-slate-600">{label}</p>
      <p className="font-semibold text-slate-900">
        {count} {count === 1 ? 'application' : 'applications'}
      </p>
    </div>
  );
}

const shorten = (text) => (text.length > 20 ? `${text.slice(0, 19)}…` : text);

// data: [{ label, count }]. Rows suit names, columns suit time.
export default function CountChart({ data, layout = 'rows', title }) {
  const isRows = layout === 'rows';
  const summary = data.map(({ label, count }) => `${label}: ${count}`).join(', ');

  return (
    <div
      role="img"
      aria-label={`${title}. ${summary}`}
      style={{ height: isRows ? data.length * ROW_HEIGHT : 240 }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout={isRows ? 'vertical' : 'horizontal'}
          margin={{ top: isRows ? 0 : 20, right: isRows ? 32 : 0, bottom: 0, left: 0 }}
        >
          {isRows ? (
            <>
              <XAxis type="number" hide domain={[0, 'dataMax']} />
              <YAxis
                type="category"
                dataKey="label"
                width={140}
                interval={0}
                tickFormatter={shorten}
                tick={TICK}
                tickLine={false}
                axisLine={false}
              />
            </>
          ) : (
            <XAxis
              dataKey="label"
              tick={TICK}
              tickLine={false}
              axisLine={{ stroke: '#cbd5e1' }}
              minTickGap={8}
            />
          )}
          <Tooltip content={<CountTooltip />} cursor={{ fill: '#f1f5f9' }} />
          <Bar
            dataKey="count"
            fill={TEAL}
            maxBarSize={isRows ? 16 : 36}
            radius={isRows ? [0, 4, 4, 0] : [4, 4, 0, 0]}
            isAnimationActive={false}
          >
            <LabelList
              dataKey="count"
              position={isRows ? 'right' : 'top'}
              formatter={(count) => (count > 0 || isRows ? count : '')}
              fill="#0f172a"
              fontSize={12}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
