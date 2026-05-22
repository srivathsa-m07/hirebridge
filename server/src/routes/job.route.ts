import { Router } from 'express';
import { createJob, getJobs } from '../controllers/job.controller';
import { protect } from '../middleware/auth.middleware';
import { authorize } from '../middleware/authorize.middleware';
import { validateJobCreation } from '../validators/job.validator';

const router = Router();

router.get('/', protect, getJobs);
router.post('/', protect, authorize('recruiter'), validateJobCreation, createJob);

export default router;
