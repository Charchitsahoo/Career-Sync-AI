import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    originalName: { type: String, required: true },
    fileType: { type: String, required: true, enum: ['pdf', 'docx'] },
    sizeBytes: { type: Number, required: true },
    // Only saved once text is extracted, so every stored resume is ready.
    status: { type: String, required: true, default: 'ready' },
    characterCount: { type: Number, required: true },
    uploadedAt: { type: Date, required: true },
    // Private content: left out of query results unless explicitly selected.
    text: { type: String, required: true, select: false },
  },
  { timestamps: true },
);

resumeSchema.index({ user: 1, uploadedAt: -1 });

export default mongoose.model('Resume', resumeSchema);
