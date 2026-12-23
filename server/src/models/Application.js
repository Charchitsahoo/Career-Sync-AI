import mongoose from 'mongoose';

// In the order an application normally moves.
export const APPLICATION_STATUSES = [
  'saved',
  'applied',
  'assessment',
  'interview',
  'offered',
  'rejected',
];

// One job in a user's application tracker. The job details are a copy, so the
// record stays complete if the listing is deleted.
const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // Null for a job the user typed in, or once the listing is deleted.
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', default: null },
    title: { type: String, required: true },
    company: { type: String, required: true },
    location: { type: String, default: '' },
    salary: { type: String, default: '' },
    jobUrl: { type: String, default: '' },
    status: { type: String, required: true, enum: APPLICATION_STATUSES },
    // The last status before a rejection, so a rejected application that had an
    // interview still counts in the interview rate.
    lastStage: { type: String, required: true, enum: APPLICATION_STATUSES },
    // A calendar day such as "2026-03-31", which has no time zone.
    appliedOn: { type: String, default: '' },
    interviewAt: { type: Date, default: null },
    notes: { type: String, default: '' },
    // The same job cannot be tracked twice.
    dedupeKey: { type: String, required: true },
  },
  { timestamps: true },
);

applicationSchema.index({ user: 1, dedupeKey: 1 }, { unique: true });
applicationSchema.index({ user: 1, updatedAt: -1 });
applicationSchema.index({ job: 1 });

export default mongoose.model('Application', applicationSchema);
