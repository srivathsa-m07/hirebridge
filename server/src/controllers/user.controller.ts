import { Response } from 'express';
import userService from '../services/user.service';
import { AuthRequest } from '../types/auth';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../utils/appError';
import { sendSuccess } from '../utils/response';

export const uploadResume = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  if (!req.file) throw new AppError('No resume file uploaded', 400);

  const result = await userService.uploadResume(
    req.user._id.toString(),
    req.file.buffer,
    req.file.originalname,
    req.file.mimetype
  );
  sendSuccess(res, result, 'Resume uploaded successfully');
});

