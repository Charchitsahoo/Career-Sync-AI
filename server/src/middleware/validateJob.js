import { jobSchema } from '../schemas/jobSchema.js';
import ApiError from '../utils/ApiError.js';

export default function validateJob(req, res, next) {
  const { success, data, error } = jobSchema.safeParse(req.body ?? {});

  if (!success) {
    const errors = {};
    for (const { path, message } of error.issues) errors[path[0]] ??= message;
    throw new ApiError(400, 'Please check the highlighted fields', errors);
  }
  req.body = data;
  next();
}
