import { listRecentActivity } from './activityService.js';
import { getAnalysisSummary } from './analysisService.js';
import { getApplicationStats } from './applicationService.js';
import { getReportSummary } from './atsReportService.js';
import { countSavedJobs } from './jobService.js';
import { listResumes } from './resumeService.js';
import { getLearningSummary } from './skillGapService.js';

// Everything the overview page shows, in one request. Each part comes from the
// service that owns it. Nothing here calls Gemini.
export async function getDashboard(userId) {
  const [resumes, analyses, atsReports, savedJobs, applications, learning, activity] =
    await Promise.all([
      listResumes(userId),
      getAnalysisSummary(userId),
      getReportSummary(userId),
      countSavedJobs(userId),
      getApplicationStats(userId),
      getLearningSummary(userId),
      listRecentActivity(userId),
    ]);

  return { resumes, analyses, atsReports, savedJobs, applications, learning, activity };
}
