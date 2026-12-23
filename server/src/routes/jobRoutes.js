import { Router } from 'express';
import * as jobController from '../controllers/jobController.js';
import noStore from '../middleware/noStore.js';
import { jobMatchLimiter } from '../middleware/rateLimiters.js';
import requireAdmin from '../middleware/requireAdmin.js';
import requireAuth from '../middleware/requireAuth.js';
import requireDatabase from '../middleware/requireDatabase.js';
import validateJob from '../middleware/validateJob.js';

const router = Router();

router.use(requireDatabase, requireAuth, noStore);

router.get('/', jobController.listJobs);
router.get('/:id', jobController.getJob);
router.post('/:id/match', jobMatchLimiter, jobController.reviewMatch);
router.put('/:id/save', jobController.saveJob);
router.delete('/:id/save', jobController.unsaveJob);

router.post('/', requireAdmin, validateJob, jobController.createJob);
router.put('/:id', requireAdmin, validateJob, jobController.updateJob);
router.delete('/:id', requireAdmin, jobController.deleteJob);

export default router;
