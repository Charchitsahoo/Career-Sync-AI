import { Router } from 'express';
import {
  getCurrentUser,
  login,
  register,
  updateCurrentUser,
} from '../controllers/authController.js';
import noStore from '../middleware/noStore.js';
import { loginLimiter, registerLimiter } from '../middleware/rateLimiters.js';
import requireAuth from '../middleware/requireAuth.js';
import requireDatabase from '../middleware/requireDatabase.js';
import validateBody from '../middleware/validateBody.js';
import { validateLogin, validateRegister } from '../middleware/validateAuth.js';
import { accountSchema } from '../schemas/accountSchema.js';

const router = Router();

router.use(requireDatabase, noStore);

router.post('/register', validateRegister, registerLimiter, register);
router.post('/login', validateLogin, loginLimiter, login);
router.get('/me', requireAuth, getCurrentUser);
router.patch('/me', requireAuth, validateBody(accountSchema), updateCurrentUser);

export default router;
