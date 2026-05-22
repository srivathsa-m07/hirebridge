import { Router } from 'express';
import { protect } from '../middleware/auth.middleware';
import { authorize } from '../middleware/authorize.middleware';
import { requirePermission } from '../middleware/permission.middleware';
import {
  getAuditLogs,
  scheduleInterview,
  listRecruiterInterviews,
  listStudentInterviews,
  updateInterviewStatus,
  searchCandidates,
  saveCandidateSearch,
  listSavedSearches,
  deleteSavedSearch,
  addCollaborationComment,
  getCollaborationComments,
  getPipelineReport,
  getCandidateReport,
  exportPipelineCsv,
  checkResumeIntegrity,
} from '../controllers/enterprise.controller';

const router = Router();

router.get('/audit', protect, authorize('recruiter'), requirePermission('audit.view'), getAuditLogs);

router.post('/interviews', protect, authorize('recruiter'), requirePermission('interviews.manage'), scheduleInterview);
router.get('/interviews', protect, authorize('recruiter'), listRecruiterInterviews);
router.patch('/interviews/:id', protect, authorize('recruiter'), updateInterviewStatus);
router.get('/interviews/student', protect, authorize('student'), listStudentInterviews);

router.get('/candidates/search', protect, authorize('recruiter'), requirePermission('candidates.search'), searchCandidates);
router.post('/searches', protect, authorize('recruiter'), saveCandidateSearch);
router.get('/searches', protect, authorize('recruiter'), listSavedSearches);
router.delete('/searches/:id', protect, authorize('recruiter'), deleteSavedSearch);

router.post('/collaboration/comments', protect, authorize('recruiter'), requirePermission('collaboration.participate'), addCollaborationComment);
router.get('/collaboration/:applicationId', protect, authorize('recruiter'), getCollaborationComments);

router.get('/reports/pipeline/:jobId', protect, authorize('recruiter'), requirePermission('reports.export'), getPipelineReport);
router.get('/reports/candidate/:applicationId', protect, authorize('recruiter'), requirePermission('reports.export'), getCandidateReport);
router.get('/reports/pipeline/:jobId/export.csv', protect, authorize('recruiter'), requirePermission('reports.export'), exportPipelineCsv);

router.get('/integrity/:userId', protect, authorize('recruiter'), checkResumeIntegrity);

export default router;
