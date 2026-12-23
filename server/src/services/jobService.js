import mongoose from 'mongoose';
import Application from '../models/Application.js';
import Job from '../models/Job.js';
import JobMatch from '../models/JobMatch.js';
import SavedJob from '../models/SavedJob.js';
import SkillGap from '../models/SkillGap.js';
import ApiError from '../utils/ApiError.js';
import hashText from '../utils/hashText.js';
import { recordActivity, undoSavedJobActivity, unlinkActivity } from './activityService.js';

const DUPLICATE_KEY = 11000;

export const jobNotFound = () => new ApiError(404, 'Job not found');

export const toPublicJob = (job) => ({
  id: job.id,
  title: job.title,
  company: job.company,
  location: job.location,
  description: job.description,
  requiredSkills: job.requiredSkills,
  experienceLevel: job.experienceLevel,
  employmentType: job.employmentType,
  salary: job.salary,
  source: job.source,
  applicationUrl: job.applicationUrl,
  verifiedAt: job.verifiedAt,
  isOpen: job.isOpen,
  createdAt: job.createdAt,
});

export async function findJob(jobId) {
  const job = mongoose.isObjectIdOrHexString(jobId) && (await Job.findById(jobId));
  if (!job) throw jobNotFound();
  return job;
}

function toDocument({ isVerified, ...job }, previous) {
  const { title, location, description, requiredSkills, experienceLevel, employmentType } = job;
  const matchContent = [
    title,
    job.company,
    location,
    description,
    requiredSkills,
    experienceLevel,
    employmentType,
  ];

  // An edit keeps the last check, unless it points to a different opening.
  const lastCheck =
    previous?.applicationUrl === job.applicationUrl ? previous.verifiedAt : null;

  return {
    ...job,
    verifiedAt: isVerified ? new Date() : lastCheck,
    contentHash: hashText(JSON.stringify(matchContent)),
  };
}

async function rejectDuplicateLink(write) {
  try {
    return await write();
  } catch (error) {
    if (error.code !== DUPLICATE_KEY) throw error;
    const message = 'A job with this application link already exists';
    throw new ApiError(409, message, { applicationUrl: message });
  }
}

// Takes data that passed jobSchema. A future job API importer can call this.
export async function createJob(input) {
  return toPublicJob(await rejectDuplicateLink(() => Job.create(toDocument(input))));
}

export async function updateJob(jobId, input) {
  const previous = await findJob(jobId);
  const job = await rejectDuplicateLink(() =>
    Job.findOneAndUpdate(
      { _id: jobId },
      { $set: toDocument(input, previous) },
      { returnDocument: 'after', runValidators: true },
    ),
  );
  if (!job) throw jobNotFound();
  return toPublicJob(job);
}

export async function deleteJob(jobId) {
  await findJob(jobId);
  // References go first: if this fails halfway, the job can be deleted again.
  await Promise.all([
    SavedJob.deleteMany({ job: jobId }),
    JobMatch.deleteMany({ job: jobId }),
    // People keep their roadmap and application, just without the link to the job.
    SkillGap.updateMany({ job: jobId }, { $set: { job: null } }),
    Application.updateMany({ job: jobId }, { $set: { job: null } }),
    unlinkActivity(jobId),
  ]);
  await Job.deleteOne({ _id: jobId });
}

export async function saveJob(userId, jobId) {
  const job = await findJob(jobId);
  try {
    await SavedJob.create({ user: userId, job: jobId });
  } catch (error) {
    // Saving twice is fine: it is already saved.
    if (error.code === DUPLICATE_KEY) return;
    throw error;
  }
  await recordActivity(userId, 'job_saved', {
    subject: `${job.title} at ${job.company}`,
    ref: job.id,
  });
}

export async function unsaveJob(userId, jobId) {
  if (!mongoose.isObjectIdOrHexString(jobId)) throw jobNotFound();
  await SavedJob.deleteOne({ user: userId, job: jobId });
  await undoSavedJobActivity(userId, jobId);
}

export const countSavedJobs = (userId) => SavedJob.countDocuments({ user: userId });
