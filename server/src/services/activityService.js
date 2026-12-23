import Activity from '../models/Activity.js';

const RECENT_LIMIT = 8;

// Saves one event. The user's action has already worked by now, so a problem
// here is logged and never shown as an error.
export async function recordActivity(user, type, details) {
  try {
    await Activity.create({ user, type, ...details });
  } catch (error) {
    console.error(`Could not record activity ${type}: ${error.message}`);
  }
}

export async function listRecentActivity(user) {
  const items = await Activity.find({ user }).sort({ createdAt: -1, _id: -1 }).limit(RECENT_LIMIT);
  return items.map(({ id, type, subject, detail, ref, resume, createdAt }) => ({
    id,
    type,
    subject,
    detail,
    refId: ref && String(ref),
    resumeId: resume && String(resume),
    createdAt,
  }));
}

// Keeps the event but removes the link to a deleted record.
export const unlinkActivity = (ref) => Activity.updateMany({ ref }, { $set: { ref: null } });

// Events about a deleted resume can name the file, so they go with it.
export const deleteResumeActivity = (user, resume) => Activity.deleteMany({ user, resume });

// For something the user undid, such as unticking a task or unsaving a job.
export const undoTaskActivity = (user, tasks) =>
  Activity.deleteMany({ user, task: { $in: tasks } });
export const undoSavedJobActivity = (user, job) =>
  Activity.deleteMany({ user, type: 'job_saved', ref: job });
