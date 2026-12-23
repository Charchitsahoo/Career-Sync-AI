import { ChevronDown, ChevronUp, Equal } from 'lucide-react';

const STYLES = {
  high: [ChevronUp, 'High priority', 'bg-red-50 text-red-800'],
  medium: [Equal, 'Medium priority', 'bg-amber-50 text-amber-900'],
  low: [ChevronDown, 'Low priority', 'bg-slate-100 text-slate-700'],
};

export default function PriorityBadge({ priority }) {
  const [Icon, label, style] = STYLES[priority];

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${style}`}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      {label}
    </span>
  );
}
