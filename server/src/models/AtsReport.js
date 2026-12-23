import mongoose from 'mongoose';

const atsReportSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    resume: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', required: true },
    // The file name at the time, since the resume can be replaced later.
    resumeName: { type: String, required: true },
    jobTitle: { type: String, default: '' },
    company: { type: String, default: '' },
    jobDescription: { type: String, required: true },
    // Identifies this exact resume text and job, so it is never paid for twice.
    contentHash: { type: String, required: true },
    aiModel: { type: String, required: true },
    // Built by atsScoring.js from a validated Gemini reply.
    result: { type: Object, required: true },
  },
  { timestamps: true, minimize: false },
);

atsReportSchema.index({ resume: 1, contentHash: 1 }, { unique: true });
atsReportSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model('AtsReport', atsReportSchema);
