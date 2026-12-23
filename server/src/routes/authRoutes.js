import { Router } from 'express';
import { getCurrentUser, login, register } from '../controllers/authController.js';
import { loginLimiter, registerLimiter } from '../middleware/rateLimiters.js';
import requireAuth from '../middleware/requireAuth.js';
import requireDatabase from '../middleware/requireDatabase.js';
import { validateLogin, validateRegister } from '../middleware/validateAuth.js';

const router = Router();

router.use(requireDatabase);

router.post('/register', validateRegister, registerLimiter, register);
router.post('/login', validateLogin, loginLimiter, login);
router.get('/me', requireAuth, getCurrentUser);

export default router;
