import {
  Bookmark,
  CircleCheck,
  ClipboardList,
  FileText,
  FileUp,
  GraduationCap,
  MoveRight,
  ScanSearch,
  TrendingUp,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Card, { EmptyText } from '../analysis/Card.jsx';
import { formatDateTime, STATUS_LABELS } from '../applications/applicationLabels.js';

// Keys match ACTIVITY_TYPES in server/src/models/Activity.js.
const analysisLink = ({ refId, resumeId }) => `/resumes/${resumeId}/analysis?analysisId=${refId}`;
const roadmapLink = ({ refId }) => `/skill-gaps/${refId}?view=roadmap`;
const applicationLink = ({ refId }) => `/applications/${refId}`;

const TYPES = {
  resume_uploaded: { icon: FileUp, label: 'Resume uploaded', link: () => '/resumes' },
  resume_replaced: { icon: FileUp, label: 'Resume replaced', link: () => '/resumes' },
  resume_analyzed: { icon: FileText, label: 'Resume analyzed', link: analysisLink },
  ats_completed: { icon: ScanSearch, label: 'ATS check completed', link: ({ refId }) => `/ats/${refId}` },
  job_saved: { icon: Bookmark, label: 'Job saved', link: ({ refId }) => `/jobs/${refId}` },
  application_added: { icon: ClipboardList, label: 'Application added', link: applicationLink },
  application_status_changed: {
    icon: MoveRight,
    label: 'Application moved',
    link: applicationLink,
  },
  skill_gap_analyzed: {
    icon: TrendingUp,
    label: 'Skill gaps analyzed',
    link: ({ refId }) => `/skill-gaps/${refId}`,
  },
  learning_task_completed: { icon: CircleCheck, label: 'Task completed', link: roadmapLink },
  learning_skill_completed: { icon: GraduationCap, label: 'Skill completed', link: roadmapLink },
};

export default function ActivityCard({ activity }) {
  return (
    <Card title="Recent activity">
      {activity.length === 0 ? (
        <EmptyText>Nothing yet. What you do in CareerSync AI will appear here.</EmptyText>
      ) : (
        <ul className="space-y-4">
          {activity.map((item) => {
            const { icon: Icon, label, link } = TYPES[item.type];
            const detail = STATUS_LABELS[item.detail] ?? item.detail;
            return (
              <li key={item.id} className="flex gap-3">
                <Icon aria-hidden="true" className="mt-0.5 size-4.5 shrink-0 text-teal-700" />
                <div className="min-w-0 text-sm">
                  <p className="text-slate-600">
                    {label}
                    {detail && `: ${detail}`}
                  </p>
                  {item.refId ? (
                    <Link
                      to={link(item)}
                      className="font-medium break-words text-slate-900 hover:underline"
                    >
                      {item.subject}
                    </Link>
                  ) : (
                    <p className="font-medium break-words text-slate-900">{item.subject}</p>
                  )}
                  <p className="text-slate-600">{formatDateTime(item.createdAt)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
