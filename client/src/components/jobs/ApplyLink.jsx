import { ExternalLink } from 'lucide-react';
import { buttonClass } from '../Button.jsx';

export default function ApplyLink({ job }) {
  return (
    <a
      href={job.applicationUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Apply for ${job.title} at ${job.company} (opens in a new tab)`}
      className={buttonClass}
    >
      <span className="flex items-center gap-1.5">
        Apply now
        <ExternalLink aria-hidden="true" className="size-4" />
      </span>
    </a>
  );
}
