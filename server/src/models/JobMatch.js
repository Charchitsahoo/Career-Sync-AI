import mongoose from 'mongoose';

// A saved Gemini review of one resume against one job.
const jobMatchSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    resume: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', required: true },
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    // The review only counts while both of these still match.
    resumeHash: { type: String, required: true },
    jobHash: { type: String, required: true },
    aiModel: { type: String, required: true },
    // Built by jobScoring.js from a validated Gemini reply.
    result: { type: Object, required: true },
  },
  { timestamps: true, minimize: false },
);

jobMatchSchema.index({ resume: 1, job: 1 }, { unique: true });
jobMatchSchema.index({ job: 1 }); // for deleting a job

export default mongoose.model('JobMatch', jobMatchSchema);
