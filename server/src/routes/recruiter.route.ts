import { Router } from 'express';
import { getRecruiterStats, getRecruiterJobs } from '../controllers/recruiter.controller';
import {
  getShortlistRecommendations,
  compareCandidates,
  getJobRecruitmentInsights,
} from '../controllers/intelligence.controller';
import { protect } from '../middleware/auth.middleware';
import { authorize } from '../middleware/authorize.middleware';

const router = Router();

router.get('/stats', protect, authorize('recruiter'), getRecruiterStats);
router.get('/jobs', protect, authorize('recruiter'), getRecruiterJobs);
router.get('/jobs/:jobId/recommendations', protect, authorize('recruiter'), getShortlistRecommendations);
router.get('/jobs/:jobId/insights', protect, authorize('recruiter'), getJobRecruitmentInsights);
router.post('/compare', protect, authorize('recruiter'), compareCandidates);

export default router;
