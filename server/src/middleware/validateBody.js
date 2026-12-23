import ApiError from '../utils/ApiError.js';

// Checks req.body against a Zod schema and replaces it with the clean result.
export default function validateBody(schema) {
  return (req, res, next) => {
    const { success, data, error } = schema.safeParse(req.body ?? {});

    if (!success) {
      const errors = {};
      for (const { path, message } of error.issues) errors[path[0]] ??= message;
      throw new ApiError(400, 'Please check the highlighted fields', errors);
    }
    req.body = data;
    next();
  };
}
