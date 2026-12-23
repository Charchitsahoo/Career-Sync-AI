import mongoose from 'mongoose';

export const LEVELS = ['none', 'beginner', 'intermediate', 'advanced'];
export const PRIORITIES = ['high', 'medium', 'low'];
export const STAGES = ['beginner', 'intermediate', 'advanced'];
export const SKILL_STATUSES = ['not-started', 'in-progress', 'completed'];

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  isDone: { type: Boolean, default: false },
});

const roadmapSkillSchema = new mongoose.Schema({
  name: { type: String, required: true },
  stage: { type: String, required: true, enum: STAGES },
  priority: { type: String, required: true, enum: PRIORITIES },
  reason: { type: String, required: true },
  // What the resume showed. The user updates currentLevel while learning.
  startLevel: { type: String, required: true, enum: LEVELS },
  currentLevel: { type: String, required: true, enum: LEVELS },
  targetLevel: { type: String, required: true, enum: LEVELS },
  hours: { type: Number, required: true },
  resources: [{ _id: false, title: String, provider: String, url: String }],
  projectDescription: { type: String, required: true },
  status: { type: String, enum: SKILL_STATUSES, default: 'not-started' },
  // One for each topic, then the practical project.
  tasks: [taskSchema],
});

const roadmapSchema = new mongoose.Schema(
  {
    aiModel: { type: String, required: true },
    createdAt: { type: Date, required: true },
    skills: [roadmapSkillSchema],
    // The skill the user last worked on, so they can pick up from there.
    lastSkill: { type: mongoose.Schema.Types.ObjectId, default: null },
  },
  { _id: false },
);

// One comparison of a resume with a target role, plus its learning roadmap.
const skillGapSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    resume: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', required: true },
    resumeName: { type: String, required: true },
    // Null for a role the user typed in, or once the listing is deleted.
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', default: null },
    targetType: { type: String, required: true, enum: ['job', 'role'] },
    targetRole: { type: String, required: true },
    company: { type: String, default: '' },
    experienceLevel: { type: String, required: true },
    // Identifies this exact resume text and target, so it is never paid for twice.
    contentHash: { type: String, required: true },
    aiModel: { type: String, required: true },
    // Built by skillGapScoring.js from a validated Gemini reply.
    result: { type: Object, required: true },
    roadmap: { type: roadmapSchema, default: null },
  },
  // optimisticConcurrency: two quick clicks can never overwrite each other.
  { timestamps: true, minimize: false, optimisticConcurrency: true },
);

skillGapSchema.index({ resume: 1, contentHash: 1 }, { unique: true });
skillGapSchema.index({ user: 1, updatedAt: -1 });
skillGapSchema.index({ job: 1 });

export default mongoose.model('SkillGap', skillGapSchema);
