import { jobSchema } from '../schemas/jobSchema.js';
import validateBody from './validateBody.js';

export default validateBody(jobSchema);
