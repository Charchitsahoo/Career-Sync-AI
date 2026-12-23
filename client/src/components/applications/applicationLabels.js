// Keys match APPLICATION_STATUSES in server/src/models/Application.js.
export const STATUS_LABELS = {
  saved: 'Saved',
  applied: 'Applied',
  assessment: 'Assessment',
  interview: 'Interview',
  offered: 'Offered',
  rejected: 'Rejected',
};

export const formatDateTime = (value) =>
  new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

// Days such as "2026-03-31" have no time zone, so they are read as local days.
export function parseDay(day) {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year, month - 1, date);
}

export const formatDay = (day) =>
  parseDay(day).toLocaleDateString(undefined, { dateStyle: 'medium' });

const pad = (number) => String(number).padStart(2, '0');

export const toDay = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

// The format that <input type="datetime-local"> needs.
export function toLocalInput(value) {
  if (!value) return '';
  const date = new Date(value);
  return `${toDay(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
