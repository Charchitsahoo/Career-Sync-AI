import mongoose from 'mongoose';

const analysisSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    resume: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', required: true },
    // The file name at the time, since the resume can be replaced later.
    resumeName: { type: String, required: true },
    // Identifies the exact resume text, so the same text is never paid for twice.
    contentHash: { type: String, required: true },
    aiModel: { type: String, required: true },
    truncated: { type: Boolean, required: true },
    // Already validated against resumeAnalysisSchema before saving.
    result: { type: Object, required: true },
  },
  { timestamps: true, minimize: false },
);

analysisSchema.index({ resume: 1, contentHash: 1 }, { unique: true });
analysisSchema.index({ user: 1, resume: 1, createdAt: -1 });
analysisSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model('Analysis', analysisSchema);
