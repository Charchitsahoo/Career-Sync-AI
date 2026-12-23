import { Router } from 'express';
import {
  createResume,
  deleteResume,
  getResume,
  listResumes,
  replaceResume,
} from '../controllers/resumeController.js';
import { uploadLimiter } from '../middleware/rateLimiters.js';
import requireAuth from '../middleware/requireAuth.js';
import requireDatabase from '../middleware/requireDatabase.js';
import uploadResume from '../middleware/uploadResume.js';

const router = Router();

router.use(requireDatabase, requireAuth);

// Resumes are private: keep them out of browser and proxy caches.
router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

router.get('/', listResumes);
router.post('/', uploadLimiter, uploadResume, createResume);
router.get('/:id', getResume);
router.put('/:id', uploadLimiter, uploadResume, replaceResume);
router.delete('/:id', deleteResume);

export default router;
