import { Router } from 'express';
import { getDashboard } from '../controllers/dashboardController.js';
import noStore from '../middleware/noStore.js';
import requireAuth from '../middleware/requireAuth.js';
import requireDatabase from '../middleware/requireDatabase.js';

const router = Router();

router.get('/', requireDatabase, requireAuth, noStore, getDashboard);

export default router;
