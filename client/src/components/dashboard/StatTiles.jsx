import {
  Bookmark,
  CalendarCheck,
  FileChartColumn,
  FileText,
  GraduationCap,
  ScanSearch,
  Send,
  Trophy,
} from 'lucide-react';
import StatTile from './StatTile.jsx';

export default function StatTiles({ data }) {
  const { analyses, atsReports, savedJobs, applications, learning } = data;
  const [latestAnalysis] = analyses.history;
  const roadmap = learning?.roadmap;
  const notSent = applications.total - applications.sent;

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <StatTile
        label="Latest resume score"
        value={latestAnalysis?.overallScore ?? null}
        detail={latestAnalysis && 'AI estimate out of 100'}
        icon={FileText}
        to="/resumes"
      />
      <StatTile
        label="Latest ATS score"
        value={atsReports.latest?.overallScore ?? null}
        detail={atsReports.latest && 'AI estimate out of 100'}
        icon={ScanSearch}
        to={atsReports.latest ? `/ats/${atsReports.latest.id}` : '/ats'}
      />
      <StatTile
        label="Applications sent"
        value={applications.sent}
        detail={notSent > 0 ? `${notSent} more not sent yet` : null}
        icon={Send}
        to="/applications"
      />
      <StatTile
        label="Interviews"
        value={applications.interviews}
        detail={applications.sent > 0 ? `${applications.interviewRate}% of applications` : null}
        icon={CalendarCheck}
        to="/applications?view=analytics"
      />
      <StatTile
        label="Resume analyses"
        value={analyses.total}
        icon={FileChartColumn}
        to="/resumes"
      />
      <StatTile label="Saved jobs" value={savedJobs} icon={Bookmark} to="/jobs?saved=true" />
      <StatTile
        label="Offers"
        value={applications.offers}
        detail={applications.sent > 0 ? `${applications.offerRate}% of applications` : null}
        icon={Trophy}
        to="/applications?view=analytics"
      />
      <StatTile
        label="Skill roadmap"
        value={roadmap ? `${roadmap.progress.percentage}%` : null}
        detail={roadmap && `${roadmap.progress.done} of ${roadmap.progress.total} tasks`}
        icon={GraduationCap}
        to={roadmap ? `/skill-gaps/${learning.id}?view=roadmap` : '/skill-gaps'}
      />
    </div>
  );
}
