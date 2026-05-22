import { Request, Response } from 'express';
import authService from '../services/auth.service';
import { AuthRequest } from '../types/auth';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../utils/appError';
import { sendSuccess } from '../utils/response';

export const signup = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.signup(req.body);
  sendSuccess(res, result, 'Signup successful', 201);
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.login(req.body);
  sendSuccess(res, result, 'Login successful');
});

export const changePassword = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const result = await authService.changePassword(req.user._id.toString(), req.body);
  sendSuccess(res, result, 'Password changed successfully');
});

export const getMe = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = req.user;
  if (!user) throw new AppError('User not found', 404);
  sendSuccess(res, user, 'Profile retrieved');
});

