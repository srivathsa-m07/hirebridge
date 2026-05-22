import { Response } from 'express';
import { AuthRequest } from '../types/auth';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../utils/appError';
import { sendSuccess } from '../utils/response';
import auditService from '../services/audit.service';
import interviewService from '../services/interview.service';
import searchService from '../services/search.service';
import reportService from '../services/report.service';
import collaborationService from '../services/collaboration.service';
import resumeIntegrityService from '../services/resumeIntegrity.service';
import userRepository from '../repositories/user.repository';
import type { CandidateSearchFilters } from '../types/phase4';

export const getAuditLogs = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const result = await auditService.list({
    entityType: req.query.entityType ? String(req.query.entityType) : undefined,
    entityId: req.query.entityId ? String(req.query.entityId) : undefined,
    userId: req.query.userId ? String(req.query.userId) : undefined,
    page: req.query.page ? parseInt(String(req.query.page), 10) : 1,
    limit: req.query.limit ? parseInt(String(req.query.limit), 10) : 50,
  });
  sendSuccess(res, result, 'Audit logs retrieved');
});

export const scheduleInterview = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const result = await interviewService.schedule(req.user, req.body);
  sendSuccess(res, result, 'Interview scheduled', 201);
});

export const listRecruiterInterviews = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const jobId = req.query.jobId ? String(req.query.jobId) : undefined;
  const result = await interviewService.listForRecruiter(req.user._id.toString(), jobId);
  sendSuccess(res, result, 'Interviews retrieved');
});

export const listStudentInterviews = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const result = await interviewService.listForStudent(req.user._id.toString());
  sendSuccess(res, result, 'Interviews retrieved');
});

export const updateInterviewStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const result = await interviewService.updateStatus(
    req.user._id.toString(),
    String(req.params.id),
    req.body.status
  );
  sendSuccess(res, result, 'Interview updated');
});

export const searchCandidates = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const q = req.query;
  const filters: CandidateSearchFilters = {
    jobId: String(q.jobId || ''),
    skills: q.skills ? String(q.skills) : undefined,
    minAts: q.minAts ? parseFloat(String(q.minAts)) : undefined,
    maxAts: q.maxAts ? parseFloat(String(q.maxAts)) : undefined,
    stage: q.stage ? String(q.stage) : undefined,
    college: q.college ? String(q.college) : undefined,
    minExperience: q.minExperience ? parseInt(String(q.minExperience), 10) : undefined,
    certification: q.certification ? String(q.certification) : undefined,
    project: q.project ? String(q.project) : undefined,
    profileStrength: q.profileStrength ? String(q.profileStrength) : undefined,
    sortBy: (q.sortBy as CandidateSearchFilters['sortBy']) || 'totalScore',
    sortDir: (q.sortDir as CandidateSearchFilters['sortDir']) || 'desc',
    page: q.page ? parseInt(String(q.page), 10) : 1,
    limit: q.limit ? parseInt(String(q.limit), 10) : 30,
  };
  if (!filters.jobId) throw new AppError('jobId is required', 400);
  const result = await searchService.searchCandidates(req.user._id.toString(), filters);
  sendSuccess(res, result, 'Search results');
});

export const saveCandidateSearch = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const doc = await searchService.saveSearch(
    req.user._id.toString(),
    req.body.name,
    req.body.filters || {},
    req.body.jobId
  );
  sendSuccess(res, { id: doc._id.toString() }, 'Search saved', 201);
});

export const listSavedSearches = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const result = await searchService.listSavedSearches(req.user._id.toString());
  sendSuccess(res, result, 'Saved searches');
});

export const deleteSavedSearch = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  await searchService.deleteSavedSearch(req.user._id.toString(), String(req.params.id));
  sendSuccess(res, { ok: true }, 'Deleted');
});

export const addCollaborationComment = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const result = await collaborationService.addComment(
    req.user,
    req.body.applicationId,
    req.body.content
  );
  sendSuccess(res, result, 'Comment added');
});

export const getCollaborationComments = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const result = await collaborationService.getComments(String(req.params.applicationId));
  sendSuccess(res, result, 'Comments retrieved');
});

export const getPipelineReport = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const result = await reportService.pipelineReport(String(req.params.jobId), req.user._id.toString());
  sendSuccess(res, result, 'Pipeline report');
});

export const getCandidateReport = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const result = await reportService.candidateEvaluationReport(
    String(req.params.applicationId),
    req.user._id.toString()
  );
  sendSuccess(res, result, 'Candidate report');
});

export const exportPipelineCsv = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const csv = await reportService.exportPipelineCsv(String(req.params.jobId), req.user._id.toString());
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="pipeline-${req.params.jobId}.csv"`);
  res.status(200).send(csv);
});

export const checkResumeIntegrity = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const user = await userRepository.findById(String(req.params.userId));
  if (!user) throw new AppError('User not found', 404);
  const result = resumeIntegrityService.analyze(user, user.resumeText || '');
  sendSuccess(res, result, 'Integrity check complete');
});
