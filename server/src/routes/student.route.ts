import { Router } from 'express';
import { getStudentSkillGap, getProfileStrength } from '../controllers/intelligence.controller';
import { protect } from '../middleware/auth.middleware';
import { authorize } from '../middleware/authorize.middleware';

const router = Router();

router.get('/skill-gap', protect, authorize('student'), getStudentSkillGap);
router.get('/profile-strength', protect, authorize('student'), getProfileStrength);

export default router;
