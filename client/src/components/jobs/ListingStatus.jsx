import { BadgeCheck, CircleSlash, Info } from 'lucide-react';
import { formatDate } from './jobLabels.js';

const VERIFIED_FOR_DAYS = 14;

function getStatus({ isOpen, verifiedAt }) {
  if (!isOpen) return [CircleSlash, 'text-red-800', 'Closed'];
  if (!verifiedAt) {
    return [Info, 'text-slate-600', 'Curated listing, not confirmed as still open'];
  }

  const daysOld = (Date.now() - new Date(verifiedAt)) / 86_400_000;
  return daysOld <= VERIFIED_FOR_DAYS
    ? [BadgeCheck, 'text-teal-800', `Verified open on ${formatDate(verifiedAt)}`]
    : [Info, 'text-slate-600', `Curated listing, last checked on ${formatDate(verifiedAt)}`];
}

export default function ListingStatus({ job }) {
  const [Icon, color, label] = getStatus(job);

  return (
    <p className={`flex items-center gap-1.5 text-sm ${color}`}>
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      {label}
    </p>
  );
}
