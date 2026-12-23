import mongoose from 'mongoose';

export const ACTIVITY_TYPES = [
  'resume_uploaded',
  'resume_replaced',
  'resume_analyzed',
  'ats_completed',
  'job_saved',
  'application_added',
  'application_status_changed',
  'skill_gap_analyzed',
  'learning_task_completed',
  'learning_skill_completed',
];

const KEEP_FOR_SECONDS = 180 * 24 * 60 * 60;

const activitySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, required: true, enum: ACTIVITY_TYPES },
  // What it was about, such as a file name or a job title.
  subject: { type: String, required: true },
  detail: { type: String, default: '' },
  // The record to open. Null once that record is deleted.
  ref: { type: mongoose.Schema.Types.ObjectId, default: null },
  resume: { type: mongoose.Schema.Types.ObjectId, default: null },
  task: { type: mongoose.Schema.Types.ObjectId, default: null },
  createdAt: { type: Date, default: Date.now },
});

activitySchema.index({ user: 1, createdAt: -1 });
activitySchema.index({ ref: 1 });
// MongoDB removes old activity by itself, which keeps the collection small.
activitySchema.index({ createdAt: 1 }, { expireAfterSeconds: KEEP_FOR_SECONDS });

export default mongoose.model('Activity', activitySchema);
