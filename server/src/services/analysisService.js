import { createHash } from 'node:crypto';
import mongoose from 'mongoose';
import Analysis from '../models/Analysis.js';
import { buildResumeAnalysisPrompt } from '../prompts/resumeAnalysisPrompt.js';
import { resumeAnalysisSchema } from '../schemas/resumeAnalysisSchema.js';
import ApiError from '../utils/ApiError.js';
import { recordActivity } from './activityService.js';
import { generateJson } from './geminiService.js';
import { getResumeWithText } from './resumeService.js';

const HISTORY_LIMIT = 20;
const RECENT_LIMIT = 6;
const DUPLICATE_KEY = 11000;

const hashText = (text) => createHash('sha256').update(text).digest('hex');

const toSummary = (analysis) => ({
  id: analysis.id,
  resumeName: analysis.resumeName,
  overallScore: analysis.result.scores.overall,
  createdAt: analysis.createdAt,
});

const toFullAnalysis = (analysis) => ({
  ...toSummary(analysis),
  aiModel: analysis.aiModel,
  truncated: analysis.truncated,
  result: analysis.result,
});

// For the dashboard: the latest analyses of all resumes, and what the newest says.
export async function getAnalysisSummary(userId) {
  const [total, recent] = await Promise.all([
    Analysis.countDocuments({ user: userId }),
    Analysis.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(RECENT_LIMIT)
      .select(
        'resume resumeName result.scores.overall result.strengths result.weaknesses result.suggestions createdAt',
      ),
  ]);

  return {
    total,
    history: recent.map((item) => ({ ...toSummary(item), resumeId: String(item.resume) })),
    insights: recent[0] && {
      strengths: recent[0].result.strengths,
      weaknesses: recent[0].result.weaknesses,
      suggestions: recent[0].result.suggestions,
    },
  };
}

// currentAnalysisId is null when the resume's present text was never analysed.
export async function getAnalysisOverview(userId, resumeId) {
  const { text, ...resume } = await getResumeWithText(userId, resumeId);
  const owned = { user: userId, resume: resumeId };

  const [history, current] = await Promise.all([
    Analysis.find(owned)
      .sort({ createdAt: -1 })
      .limit(HISTORY_LIMIT)
      .select('resumeName result.scores.overall createdAt'),
    Analysis.findOne({ ...owned, contentHash: hashText(text) }).select('_id'),
  ]);

  return { resume, history: history.map(toSummary), currentAnalysisId: current?.id ?? null };
}

export async function getAnalysis(userId, resumeId, analysisId) {
  const ids = [resumeId, analysisId];
  const analysis =
    ids.every((id) => mongoose.isObjectIdOrHexString(id)) &&
    (await Analysis.findOne({ _id: analysisId, user: userId, resume: resumeId }));

  if (!analysis) throw new ApiError(404, 'Analysis not found');
  return toFullAnalysis(analysis);
}

async function runAnalysis(userId, resume, contentHash) {
  const { truncated, ...request } = buildResumeAnalysisPrompt(resume.text);
  const { data, model } = await generateJson({ ...request, schema: resumeAnalysisSchema });
  const { isResume, ...result } = data;

  if (!isResume) {
    throw new ApiError(422, 'This document does not look like a resume, so it was not scored.');
  }

  // Gemini can take a while. Do not save results for a resume deleted meanwhile.
  await getResumeWithText(userId, resume.id);

  try {
    const analysis = await Analysis.create({
      user: userId,
      resume: resume.id,
      resumeName: resume.originalName,
      contentHash,
      aiModel: model,
      truncated,
      result,
    });
    await recordActivity(userId, 'resume_analyzed', {
      subject: resume.originalName,
      detail: `Score ${result.scores.overall}`,
      ref: analysis.id,
      resume: resume.id,
    });
    return analysis;
  } catch (error) {
    if (error.code !== DUPLICATE_KEY) throw error;
    return Analysis.findOne({ user: userId, resume: resume.id, contentHash });
  }
}

// Requests in progress, so a double click shares one Gemini call.
const inProgress = new Map();

// Calls Gemini only if this exact resume text has no saved analysis.
export async function analyzeResume(userId, resumeId) {
  const resume = await getResumeWithText(userId, resumeId);
  const contentHash = hashText(resume.text);

  const saved = await Analysis.findOne({ user: userId, resume: resumeId, contentHash });
  if (saved) return { analysis: toFullAnalysis(saved), created: false };

  const key = `${resume.id}:${contentHash}`;
  if (!inProgress.has(key)) {
    const task = runAnalysis(userId, resume, contentHash).finally(() => inProgress.delete(key));
    inProgress.set(key, task);
  }
  return { analysis: toFullAnalysis(await inProgress.get(key)), created: true };
}
