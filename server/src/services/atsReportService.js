import { createHash } from 'node:crypto';
import mongoose from 'mongoose';
import AtsReport from '../models/AtsReport.js';
import { buildAtsReportPrompt } from '../prompts/atsReportPrompt.js';
import { atsReportSchema } from '../schemas/atsReportSchema.js';
import ApiError from '../utils/ApiError.js';
import { recordActivity, unlinkActivity } from './activityService.js';
import { buildAtsReport } from './atsScoring.js';
import { generateJson } from './geminiService.js';
import { getResumeWithText } from './resumeService.js';

const HISTORY_LIMIT = 50;
const DUPLICATE_KEY = 11000;
const SUMMARY_FIELDS =
  'resumeName jobTitle company result.scores.overall result.matchingSkills result.matchingKeywords result.missingSkills createdAt';

const notFound = () => new ApiError(404, 'Report not found');

const toSummary = (report) => ({
  id: report.id,
  resumeName: report.resumeName,
  jobTitle: report.jobTitle,
  company: report.company,
  overallScore: report.result.scores.overall,
  matchingKeywords: [...report.result.matchingSkills, ...report.result.matchingKeywords],
  missingSkills: report.result.missingSkills,
  createdAt: report.createdAt,
});

const toFullReport = (report) => ({
  ...toSummary(report),
  jobDescription: report.jobDescription,
  result: report.result,
});

// Someone else's report gives the same 404 as a missing one.
function ownedBy(userId, reportId) {
  if (!mongoose.isObjectIdOrHexString(reportId)) throw notFound();
  return { _id: reportId, user: userId };
}

export async function listReports(userId) {
  const reports = await AtsReport.find({ user: userId })
    .sort({ createdAt: -1 })
    .limit(HISTORY_LIMIT)
    .select(SUMMARY_FIELDS);
  return reports.map(toSummary);
}

// For the dashboard.
export async function getReportSummary(userId) {
  const [total, latest] = await Promise.all([
    AtsReport.countDocuments({ user: userId }),
    AtsReport.findOne({ user: userId }).sort({ createdAt: -1 }).select(SUMMARY_FIELDS),
  ]);
  return { total, latest: latest && toSummary(latest) };
}

export async function getReport(userId, reportId) {
  const report = await AtsReport.findOne(ownedBy(userId, reportId));
  if (!report) throw notFound();
  return toFullReport(report);
}

export async function deleteReport(userId, reportId) {
  const { deletedCount } = await AtsReport.deleteOne(ownedBy(userId, reportId));
  if (deletedCount === 0) throw notFound();
  await unlinkActivity(reportId);
}

async function runComparison(userId, resume, job, contentHash) {
  const { data, model } = await generateJson({
    ...buildAtsReportPrompt({ resumeText: resume.text, ...job }),
    schema: atsReportSchema,
  });
  const result = data.isJobDescription && buildAtsReport(data, resume.text, job.jobDescription);

  if (!result) {
    const message = 'No job requirements were found. Paste the full job description.';
    throw new ApiError(422, message, { jobDescription: message });
  }

  // Gemini can take a while. Do not save a report for a resume deleted meanwhile.
  await getResumeWithText(userId, resume.id);

  try {
    const report = await AtsReport.create({
      user: userId,
      resume: resume.id,
      resumeName: resume.originalName,
      ...job,
      contentHash,
      aiModel: model,
      result,
    });
    await recordActivity(userId, 'ats_completed', {
      subject: job.jobTitle || 'Untitled job',
      detail: `Score ${result.scores.overall}`,
      ref: report.id,
      resume: resume.id,
    });
    return report;
  } catch (error) {
    if (error.code !== DUPLICATE_KEY) throw error;
    return AtsReport.findOne({ user: userId, resume: resume.id, contentHash });
  }
}

// Requests in progress, so a double click shares one Gemini call.
const inProgress = new Map();

// Calls Gemini only if this resume text and job have no saved report.
export async function createReport(userId, { resumeId, ...job }) {
  const resume = await getResumeWithText(userId, resumeId);
  const contentHash = createHash('sha256')
    .update(JSON.stringify([resume.text, job.jobTitle, job.company, job.jobDescription]))
    .digest('hex');

  const saved = await AtsReport.findOne({ user: userId, resume: resumeId, contentHash });
  if (saved) return { report: toFullReport(saved), created: false };

  const key = `${resume.id}:${contentHash}`;
  if (!inProgress.has(key)) {
    const task = runComparison(userId, resume, job, contentHash).finally(() =>
      inProgress.delete(key),
    );
    inProgress.set(key, task);
  }
  return { report: toFullReport(await inProgress.get(key)), created: true };
}
