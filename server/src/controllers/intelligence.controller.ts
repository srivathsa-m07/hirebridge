import { Response } from 'express';
import { AuthRequest } from '../types/auth';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../utils/appError';
import { sendSuccess } from '../utils/response';
import intelligenceService from '../services/intelligence.service';

export const getShortlistRecommendations = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const jobId = String(req.params.jobId);
  const data = await intelligenceService.getShortlistRecommendations(jobId, req.user._id.toString());
  sendSuccess(res, data, 'Recommendations retrieved');
});

export const compareCandidates = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const { applicationIds } = req.body as { applicationIds?: string[] };
  if (!Array.isArray(applicationIds) || applicationIds.length === 0) {
    throw new AppError('applicationIds array is required', 400);
  }
  const data = await intelligenceService.compareCandidates(applicationIds, req.user._id.toString());
  sendSuccess(res, data, 'Comparison ready');
});

export const getJobRecruitmentInsights = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const data = await intelligenceService.getRecruitmentInsights(String(req.params.jobId), req.user._id.toString());
  sendSuccess(res, data, 'Recruitment insights retrieved');
});

export const getStudentSkillGap = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const data = await intelligenceService.getStudentSkillGap(req.user._id.toString());
  sendSuccess(res, data, 'Skill gap report retrieved');
});

export const getProfileStrength = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const data = await intelligenceService.getProfileStrength(req.user._id.toString());
  sendSuccess(res, data, 'Profile strength retrieved');
});
