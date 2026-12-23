import { parseDay } from './applicationLabels.js';

const WEEKS = 8;
const MONTHS = 6;

function startOfWeek(date) {
  const daysSinceMonday = (date.getDay() + 6) % 7;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - daysSinceMonday);
}

// Groups [{ day, count }] into the last weeks or months, with zeros for quiet
// periods. Uses the user's own time zone.
export function groupByPeriod(days, period, now = new Date()) {
  const isWeek = period === 'week';
  const week = startOfWeek(now);
  const getStart = (stepsBack) =>
    isWeek
      ? new Date(week.getFullYear(), week.getMonth(), week.getDate() - stepsBack * 7)
      : new Date(now.getFullYear(), now.getMonth() - stepsBack, 1);
  const format = isWeek ? { day: 'numeric', month: 'short' } : { month: 'short', year: '2-digit' };

  const length = isWeek ? WEEKS : MONTHS;
  const buckets = Array.from({ length }, (_, index) => {
    const start = getStart(length - 1 - index);
    return { start, label: start.toLocaleDateString(undefined, format), count: 0 };
  });

  for (const { day, count } of days) {
    const date = parseDay(day);
    const bucket = buckets.findLast(({ start }) => start <= date);
    if (bucket) bucket.count += count;
  }
  return buckets.map(({ label, count }) => ({ label, count }));
}
