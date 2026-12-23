import { CircleAlert, CircleCheck, CircleDashed } from 'lucide-react';

// Keys match the lists in server/src/models/SkillGap.js.
export const LEVEL_LABELS = {
  none: 'None yet',
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export const STAGE_LABELS = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export const STATUS_LABELS = {
  'not-started': 'Not started',
  'in-progress': 'In progress',
  completed: 'Completed',
};

export const MATCHES = {
  matched: { label: 'Matched', icon: CircleCheck, text: 'text-teal-700', fill: 'bg-teal-700' },
  partial: { label: 'Partial', icon: CircleAlert, text: 'text-amber-700', fill: 'bg-amber-600' },
  missing: { label: 'Missing', icon: CircleDashed, text: 'text-slate-600', fill: 'bg-slate-400' },
};

export const getTargetName = ({ targetRole, company }) =>
  company ? `${targetRole} at ${company}` : targetRole;
