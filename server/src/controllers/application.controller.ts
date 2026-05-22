import { Response } from 'express';
import applicationService from '../services/application.service';
import { AuthRequest } from '../types/auth';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../utils/appError';
import { sendSuccess } from '../utils/response';

export const applyToJob = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const result = await applicationService.applyToJob(req.user._id.toString(), req.body.jobId);
  sendSuccess(res, result, 'Application submitted successfully', 201);
});

export const getApplications = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const page = req.query.page ? parseInt(String(req.query.page), 10) : undefined;
  const limit = req.query.limit ? parseInt(String(req.query.limit), 10) : undefined;
  const jobId = req.query.jobId ? String(req.query.jobId) : undefined;
  const result = await applicationService.getApplicationsForUser(req.user, { page, limit, jobId });
  sendSuccess(res, result, 'Applications retrieved successfully');
});

export const scoreRound = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const result = await applicationService.scoreRound(req.body, req.user);
  sendSuccess(res, result, 'Score saved successfully');
});

export const processRound = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const result = await applicationService.processRound(req.body);
  sendSuccess(res, result, 'Round processed successfully');
});

export const saveFeedback = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const result = await applicationService.saveFeedback(req.body.applicationId, req.body.feedback);
  sendSuccess(res, result, 'Feedback saved successfully');
});

export const completePipeline = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const result = await applicationService.completePipeline(req.body.jobId, req.body.finalStage);
  sendSuccess(res, result, 'Pipeline completed successfully');
});

export const addRecruiterNote = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const { applicationId, content, concern } = req.body;
  if (!content?.trim()) throw new AppError('Note content is required', 400);
  const result = await applicationService.addRecruiterNote(
    applicationId,
    req.user,
    content,
    Boolean(concern)
  );
  sendSuccess(res, result, 'Note added');
});

export const addDecisionHistory = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const { applicationId, action, stage, note } = req.body;
  if (!action?.trim()) throw new AppError('Action is required', 400);
  const result = await applicationService.addDecisionHistory(
    applicationId,
    req.user,
    action,
    stage || '',
    note || ''
  );
  sendSuccess(res, result, 'Decision recorded');
});

