import mongoose from 'mongoose';

const savedJobSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  },
  { timestamps: true },
);

// The database itself prevents duplicate saves.
savedJobSchema.index({ user: 1, job: 1 }, { unique: true });
savedJobSchema.index({ job: 1 }); // for deleting a job

export default mongoose.model('SavedJob', savedJobSchema);
