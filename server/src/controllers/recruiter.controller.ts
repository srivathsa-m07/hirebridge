import { Response } from 'express';
import recruiterService from '../services/recruiter.service';
import { AuthRequest } from '../types/auth';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../utils/appError';
import { sendSuccess } from '../utils/response';

export const getRecruiterStats = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const result = await recruiterService.getStats(req.user._id.toString());
  sendSuccess(res, result, 'Stats retrieved successfully');
});

export const getRecruiterJobs = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const result = await recruiterService.getJobs(req.user._id.toString());
  sendSuccess(res, result, 'Jobs retrieved successfully');
});

