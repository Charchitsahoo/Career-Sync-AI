import mongoose from 'mongoose';
import Application, { APPLICATION_STATUSES } from '../models/Application.js';
import ApiError from '../utils/ApiError.js';
import { containsText, getPageInfo } from '../utils/queries.js';
import { normalize } from '../utils/textMatch.js';
import { recordActivity, unlinkActivity } from './activityService.js';
import { findJob } from './jobService.js';

const DUPLICATE_KEY = 11000;
const MAX_APPLICATIONS = 1000;
const TOP_ROLES = 5;
const UPCOMING_INTERVIEWS = 3;

const SORTS = {
  updated: { updatedAt: -1, _id: -1 },
  applied: { appliedOn: -1, _id: -1 },
  company: { company: 1, title: 1, _id: 1 },
};

const notFound = () => new ApiError(404, 'Application not found');

const toPublicApplication = (application) => ({
  id: application.id,
  jobId: application.job && String(application.job),
  title: application.title,
  company: application.company,
  location: application.location,
  salary: application.salary,
  jobUrl: application.jobUrl,
  status: application.status,
  appliedOn: application.appliedOn,
  interviewAt: application.interviewAt,
  notes: application.notes,
  createdAt: application.createdAt,
  updatedAt: application.updatedAt,
});

// Someone else's application gives the same 404 as a missing one.
async function findOwned(userId, id) {
  const application =
    mongoose.isObjectIdOrHexString(id) && (await Application.findOne({ _id: id, user: userId }));
  if (!application) throw notFound();
  return application;
}

// Two typed-in jobs are the same if title, company and location all match.
const getManualKey = ({ title, company, location }) =>
  JSON.stringify([title, company, location].map(normalize));

async function rejectDuplicate(write) {
  try {
    return await write();
  } catch (error) {
    if (error.code !== DUPLICATE_KEY) throw error;
    throw new ApiError(409, 'This job is already in your tracker');
  }
}

// Sets the status and everything that follows from it.
function applyStatus(application, status, appliedOn) {
  if (status === 'rejected') {
    // Only a sent application can be rejected.
    const isUnsent = !application.lastStage || application.lastStage === 'saved';
    if (isUnsent) application.lastStage = 'applied';
  } else {
    application.lastStage = status;
  }
  application.status = status;

  if (appliedOn) application.appliedOn = appliedOn;
  if (status !== 'saved' && !application.appliedOn) {
    application.appliedOn = new Date().toISOString().slice(0, 10);
  }
}

// --- Reading ---

export async function listApplications(userId, { search, status, sort, page, limit }) {
  const filter = { user: userId };
  if (status) filter.status = status;
  if (search) {
    const text = containsText(search);
    filter.$or = [{ title: text }, { company: text }, { location: text }];
  }

  const { skip, ...pageInfo } = getPageInfo(await Application.countDocuments(filter), page, limit);
  const applications = await Application.find(filter)
    .sort(SORTS[sort])
    .collation({ locale: 'en', strength: 2 }) // sorts "apple" next to "Apple"
    .skip(skip)
    .limit(limit);

  return { ...pageInfo, applications: applications.map(toPublicApplication) };
}

export async function getApplication(userId, id) {
  return toPublicApplication(await findOwned(userId, id));
}

// The tracker record of one job listing, if there is one.
export async function findTrackedJob(userId, jobId) {
  const application = await Application.findOne({ user: userId, job: jobId }).select('status');
  return application && { id: application.id, status: application.status };
}

function countBy(values) {
  const counts = new Map();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return counts;
}

function getTopRoles(applications) {
  const names = new Map(applications.map(({ title }) => [normalize(title), title]));
  return [...countBy(applications.map(({ title }) => normalize(title)))]
    .map(([key, count]) => ({ role: names.get(key), count }))
    .sort((a, b) => b.count - a.count || a.role.localeCompare(b.role))
    .slice(0, TOP_ROLES);
}

// Reads a few small fields once and counts them here, so one indexed query
// answers every question. MAX_APPLICATIONS keeps it small.
export async function getApplicationStats(userId) {
  const applications = await Application.find({ user: userId })
    .limit(MAX_APPLICATIONS)
    .select('title company status lastStage appliedOn interviewAt');

  const sent = applications.filter(({ status }) => status !== 'saved');
  const countStages = (...stages) =>
    sent.filter(({ lastStage }) => stages.includes(lastStage)).length;
  const getRate = (count) => (sent.length > 0 ? Math.round((count / sent.length) * 100) : null);

  const statusCounts = countBy(applications.map(({ status }) => status));
  const interviews = countStages('interview', 'offered');
  const offers = countStages('offered');
  const now = Date.now();

  return {
    total: applications.length,
    sent: sent.length,
    byStatus: APPLICATION_STATUSES.map((status) => ({
      status,
      count: statusCounts.get(status) ?? 0,
    })),
    interviews,
    interviewRate: getRate(interviews),
    offers,
    offerRate: getRate(offers),
    topRoles: getTopRoles(applications),
    // The client groups these by week or month in the user's own time zone.
    sentByDay: [...countBy(sent.map(({ appliedOn }) => appliedOn))]
      .map(([day, count]) => ({ day, count }))
      .sort((a, b) => a.day.localeCompare(b.day)),
    upcomingInterviews: applications
      .filter(({ status, interviewAt }) => status !== 'rejected' && interviewAt?.getTime() >= now)
      .sort((a, b) => a.interviewAt - b.interviewAt)
      .slice(0, UPCOMING_INTERVIEWS)
      .map(({ id, title, company, interviewAt }) => ({ id, title, company, interviewAt })),
  };
}

// --- Changing ---

async function create(userId, details, { status, appliedOn }) {
  if ((await Application.countDocuments({ user: userId })) >= MAX_APPLICATIONS) {
    throw new ApiError(409, `You can track up to ${MAX_APPLICATIONS} applications`);
  }

  const application = new Application({ user: userId, ...details });
  applyStatus(application, status, appliedOn);
  await rejectDuplicate(() => application.save());

  await recordActivity(userId, 'application_added', {
    subject: `${application.title} at ${application.company}`,
    detail: status,
    ref: application.id,
  });
  return toPublicApplication(application);
}

export function createApplication(userId, { status, appliedOn, ...details }) {
  return create(
    userId,
    { ...details, dedupeKey: getManualKey(details) },
    { status, appliedOn },
  );
}

export async function trackJob(userId, { jobId, status, appliedOn }) {
  const job = await findJob(jobId);
  return create(
    userId,
    {
      job: job.id,
      title: job.title,
      company: job.company,
      location: job.location,
      salary: job.salary,
      jobUrl: job.applicationUrl,
      dedupeKey: `job:${job.id}`,
    },
    { status, appliedOn },
  );
}

async function saveChanges(userId, application, previousStatus) {
  await rejectDuplicate(() => application.save());
  if (application.status !== previousStatus) {
    await recordActivity(userId, 'application_status_changed', {
      subject: `${application.title} at ${application.company}`,
      detail: application.status,
      ref: application.id,
    });
  }
  return toPublicApplication(application);
}

export async function updateApplication(userId, id, { status, appliedOn, ...details }) {
  const application = await findOwned(userId, id);
  const previousStatus = application.status;

  application.set({ ...details, appliedOn });
  if (!application.dedupeKey.startsWith('job:')) application.dedupeKey = getManualKey(details);
  applyStatus(application, status, appliedOn);
  return saveChanges(userId, application, previousStatus);
}

// For the board: changes the status and keeps a date that is already set.
export async function updateStatus(userId, id, { status, appliedOn }) {
  const application = await findOwned(userId, id);
  const previousStatus = application.status;

  applyStatus(application, status, status === 'saved' ? '' : application.appliedOn || appliedOn);
  return saveChanges(userId, application, previousStatus);
}

export async function deleteApplication(userId, id) {
  const application = await findOwned(userId, id);
  await application.deleteOne();
  await unlinkActivity(application.id);
}
