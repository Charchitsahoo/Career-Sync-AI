import { Router } from 'express';
import { createAnalysis, getAnalysis, getOverview } from '../controllers/analysisController.js';
import noStore from '../middleware/noStore.js';
import { analysisLimiter } from '../middleware/rateLimiters.js';
import requireAuth from '../middleware/requireAuth.js';
import requireDatabase from '../middleware/requireDatabase.js';

// Mounted at /resumes/:resumeId/analyses
const router = Router({ mergeParams: true });

router.use(requireDatabase, requireAuth, noStore);

router.get('/', getOverview);
router.post('/', analysisLimiter, createAnalysis);
router.get('/:analysisId', getAnalysis);

export default router;
