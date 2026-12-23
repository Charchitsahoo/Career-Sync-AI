import { Router } from 'express';
import analysisRoutes from './analysisRoutes.js';
import authRoutes from './authRoutes.js';
import healthRoutes from './healthRoutes.js';
import resumeRoutes from './resumeRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/resumes/:resumeId/analyses', analysisRoutes);
router.use('/resumes', resumeRoutes);

export default router;
