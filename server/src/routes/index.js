import express, { Router } from 'express';
import { apiLimiter } from '../middleware/rateLimiters.js';
import analysisRoutes from './analysisRoutes.js';
import applicationRoutes from './applicationRoutes.js';
import atsReportRoutes from './atsReportRoutes.js';
import authRoutes from './authRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import healthRoutes from './healthRoutes.js';
import jobRoutes from './jobRoutes.js';
import resumeRoutes from './resumeRoutes.js';
import skillGapRoutes from './skillGapRoutes.js';

const router = Router();

// The host calls this every few seconds, so it comes before the limit.
router.use('/health', healthRoutes);

router.use(apiLimiter);
router.use(express.json({ limit: '200kb' }));

router.use('/auth', authRoutes);
router.use('/resumes/:resumeId/analyses', analysisRoutes);
router.use('/resumes', resumeRoutes);
router.use('/ats-reports', atsReportRoutes);
router.use('/jobs', jobRoutes);
router.use('/skill-gaps', skillGapRoutes);
router.use('/applications', applicationRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;
