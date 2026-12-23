import mongoose from 'mongoose';

export const EXPERIENCE_LEVELS = ['internship', 'entry', 'mid', 'senior'];
export const EMPLOYMENT_TYPES = ['full-time', 'part-time', 'contract', 'temporary', 'internship'];

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    company: { type: String, required: true },
    location: { type: String, required: true },
    description: { type: String, required: true },
    requiredSkills: { type: [String], required: true },
    experienceLevel: { type: String, required: true, enum: EXPERIENCE_LEVELS },
    employmentType: { type: String, required: true, enum: EMPLOYMENT_TYPES },
    salary: { type: String, default: '' },
    // Where the listing came from, such as "Company careers page".
    source: { type: String, required: true },
    // Unique, so the same opening cannot be listed twice.
    applicationUrl: { type: String, required: true, unique: true },
    // When someone last confirmed the opening on the original site, if ever.
    verifiedAt: { type: Date, default: null },
    isOpen: { type: Boolean, required: true, default: true },
    // Changes when the content that affects matching changes.
    contentHash: { type: String, required: true },
  },
  { timestamps: true },
);

jobSchema.index({ isOpen: 1, createdAt: -1 });

export default mongoose.model('Job', jobSchema);
