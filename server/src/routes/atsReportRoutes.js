import { Router } from 'express';
import {
  createReport,
  deleteReport,
  getReport,
  listReports,
} from '../controllers/atsReportController.js';
import noStore from '../middleware/noStore.js';
import { atsReportLimiter } from '../middleware/rateLimiters.js';
import requireAuth from '../middleware/requireAuth.js';
import requireDatabase from '../middleware/requireDatabase.js';
import validateAtsRequest from '../middleware/validateAtsRequest.js';

const router = Router();

router.use(requireDatabase, requireAuth, noStore);

router.get('/', listReports);
router.post('/', validateAtsRequest, atsReportLimiter, createReport);
router.get('/:id', getReport);
router.delete('/:id', deleteReport);

export default router;
