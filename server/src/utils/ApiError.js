// An expected error whose message is safe to show to the client.
// `errors` optionally maps form field names to messages.
export default class ApiError extends Error {
  constructor(statusCode, message, errors) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errors = errors;
  }
}
