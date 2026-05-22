import { Router } from 'express';
import { signup, login, getMe, changePassword } from '../controllers/auth.controller';
import { protect } from '../middleware/auth.middleware';
import { getAuthRateLimiter } from '../middleware/rateLimit.middleware';
import { validateSignup, validateLogin, validateChangePassword } from '../validators/auth.validator';

const router = Router();

router.post('/signup', getAuthRateLimiter(), validateSignup, signup);
router.post('/login', getAuthRateLimiter(), validateLogin, login);
router.get('/me', protect, getMe);
router.post('/change-password', protect, validateChangePassword, changePassword);

export default router;
