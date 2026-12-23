import { Router } from 'express';
import * as applicationController from '../controllers/applicationController.js';
import noStore from '../middleware/noStore.js';
import requireAuth from '../middleware/requireAuth.js';
import requireDatabase from '../middleware/requireDatabase.js';
import validateBody from '../middleware/validateBody.js';
import {
  applicationSchema,
  statusChangeSchema,
  trackJobSchema,
} from '../schemas/applicationSchema.js';

const router = Router();

router.use(requireDatabase, requireAuth, noStore);

router.get('/', applicationController.listApplications);
router.post('/', validateBody(applicationSchema), applicationController.createApplication);
router.get('/stats', applicationController.getStats);
router.post('/from-job', validateBody(trackJobSchema), applicationController.trackJob);

router.get('/:id', applicationController.getApplication);
router.put('/:id', validateBody(applicationSchema), applicationController.updateApplication);
router.patch('/:id/status', validateBody(statusChangeSchema), applicationController.updateStatus);
router.delete('/:id', applicationController.deleteApplication);

export default router;
