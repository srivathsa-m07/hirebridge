import { Response } from 'express';
import jobService from '../services/job.service';
import { AuthRequest } from '../types/auth';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../utils/appError';
import { sendSuccess } from '../utils/response';

export const createJob = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const result = await jobService.createJob(req.body, req.user);
  sendSuccess(res, result, 'Job created successfully', 201);
});

export const getJobs = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const result = await jobService.getJobsForUser(req.user);
  sendSuccess(res, result, 'Jobs retrieved successfully');
});

