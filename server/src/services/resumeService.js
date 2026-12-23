import mongoose from 'mongoose';
import Analysis from '../models/Analysis.js';
import AtsReport from '../models/AtsReport.js';
import JobMatch from '../models/JobMatch.js';
import Resume from '../models/Resume.js';
import SkillGap from '../models/SkillGap.js';
import ApiError from '../utils/ApiError.js';
import { deleteResumeActivity, recordActivity } from './activityService.js';
import { extractResumeText } from './textExtractionService.js';

const MAX_RESUMES_PER_USER = 5;

const toPublicResume = (resume) => ({
  id: resume.id,
  originalName: resume.originalName,
  fileType: resume.fileType,
  sizeBytes: resume.sizeBytes,
  status: resume.status,
  characterCount: resume.characterCount,
  uploadedAt: resume.uploadedAt,
});

// Every lookup includes the owner. Someone else's resume gives the same 404
// as a missing one, so ids cannot be probed.
function ownedBy(userId, resumeId) {
  if (!mongoose.isObjectIdOrHexString(resumeId)) throw notFound();
  return { _id: resumeId, user: userId };
}

const notFound = () => new ApiError(404, 'Resume not found');

async function buildContent({ buffer, ...metadata }) {
  const text = await extractResumeText(buffer, metadata.fileType);
  return { ...metadata, text, characterCount: text.length, status: 'ready', uploadedAt: new Date() };
}

export async function listResumes(userId) {
  const resumes = await Resume.find({ user: userId }).sort({ uploadedAt: -1 });
  return resumes.map(toPublicResume);
}

export async function getResumeWithText(userId, resumeId) {
  const resume = await Resume.findOne(ownedBy(userId, resumeId)).select('+text');
  if (!resume) throw notFound();
  return { ...toPublicResume(resume), text: resume.text };
}

export async function getLatestResumeWithText(userId) {
  const resume = await Resume.findOne({ user: userId }).sort({ uploadedAt: -1 }).select('+text');
  return resume && { ...toPublicResume(resume), text: resume.text };
}

export async function createResume(userId, file) {
  if ((await Resume.countDocuments({ user: userId })) >= MAX_RESUMES_PER_USER) {
    throw new ApiError(
      409,
      `You can store up to ${MAX_RESUMES_PER_USER} resumes. Replace or delete one first.`,
    );
  }
  const resume = await Resume.create({ user: userId, ...(await buildContent(file)) });
  await recordActivity(userId, 'resume_uploaded', {
    subject: resume.originalName,
    ref: resume.id,
    resume: resume.id,
  });
  return toPublicResume(resume);
}

// The old resume is only overwritten once the new file has been read.
export async function replaceResume(userId, resumeId, file) {
  const filter = ownedBy(userId, resumeId);
  if (!(await Resume.exists(filter))) throw notFound();

  const content = await buildContent(file);
  const resume = await Resume.findOneAndUpdate(
    filter,
    { $set: content },
    { returnDocument: 'after', runValidators: true },
  );
  if (!resume) throw notFound();
  await recordActivity(userId, 'resume_replaced', {
    subject: resume.originalName,
    ref: resume.id,
    resume: resume.id,
  });
  return toPublicResume(resume);
}

export async function deleteResume(userId, resumeId) {
  const filter = ownedBy(userId, resumeId);
  if (!(await Resume.exists(filter))) throw notFound();

  // Results hold personal details, so they go with the resume. They go first:
  // if this fails halfway, the resume is still there to delete again.
  await Analysis.deleteMany({ user: userId, resume: resumeId });
  await AtsReport.deleteMany({ user: userId, resume: resumeId });
  await JobMatch.deleteMany({ user: userId, resume: resumeId });
  await SkillGap.deleteMany({ user: userId, resume: resumeId });
  await deleteResumeActivity(userId, resumeId);
  await Resume.deleteOne(filter);
}
