import { Router } from 'express';
import * as skillGapController from '../controllers/skillGapController.js';
import noStore from '../middleware/noStore.js';
import { roadmapLimiter, skillGapLimiter } from '../middleware/rateLimiters.js';
import requireAuth from '../middleware/requireAuth.js';
import requireDatabase from '../middleware/requireDatabase.js';
import validateBody from '../middleware/validateBody.js';
import {
  skillGapRequestSchema,
  skillProgressSchema,
  taskProgressSchema,
} from '../schemas/skillGapSchema.js';

const router = Router();

router.use(requireDatabase, requireAuth, noStore);

router.get('/', skillGapController.listSkillGaps);
router.post(
  '/',
  validateBody(skillGapRequestSchema),
  skillGapLimiter,
  skillGapController.createSkillGap,
);
router.get('/:id', skillGapController.getSkillGap);
router.delete('/:id', skillGapController.deleteSkillGap);

router.post('/:id/roadmap', roadmapLimiter, skillGapController.createRoadmap);
router.patch(
  '/:id/skills/:skillId',
  validateBody(skillProgressSchema),
  skillGapController.updateSkill,
);
router.patch('/:id/tasks/:taskId', validateBody(taskProgressSchema), skillGapController.updateTask);

export default router;
