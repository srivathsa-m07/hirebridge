import { Router } from 'express';
import {
  applyToJob,
  getApplications,
  scoreRound,
  processRound,
  saveFeedback,
  completePipeline,
  addRecruiterNote,
  addDecisionHistory,
} from '../controllers/application.controller';
import { protect } from '../middleware/auth.middleware';
import { authorize } from '../middleware/authorize.middleware';
import { requirePermission } from '../middleware/permission.middleware';
import { validateApplication, validateScoreRound, validateProcessRound, validateFeedback, validateCompletePipeline } from '../validators/application.validator';

const router = Router();

router.get('/', protect, getApplications);
router.post('/apply', protect, validateApplication, applyToJob);
router.post('/score', protect, validateScoreRound, scoreRound);
router.post('/process-round', protect, validateProcessRound, processRound);
router.post('/feedback', protect, validateFeedback, saveFeedback);
router.post(
  '/complete-pipeline',
  protect,
  authorize('recruiter'),
  requirePermission('pipeline.complete'),
  validateCompletePipeline,
  completePipeline
);
router.post('/notes', protect, authorize('recruiter'), addRecruiterNote);
router.post('/decision-history', protect, authorize('recruiter'), addDecisionHistory);

export default router;
