import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Left out of query results unless explicitly selected.
    passwordHash: { type: String, required: true, select: false },
    // Only scripts/setAdmin.js changes this, never the API.
    isAdmin: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export default mongoose.model('User', userSchema);
