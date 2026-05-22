import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/user.model';
import { AuthRequest } from '../types/auth';
import { AppError } from '../utils/appError';
import { logger } from '../utils/logger';

export const protect = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer')) {
    return next(new AppError('Not authorized, no token', 401));
  }

  const secret = process.env.JWT_SECRET;
  if (!secret?.trim()) {
    logger.error('auth_middleware_misconfigured', { requestId: req.requestId });
    return next(new AppError('Server configuration error', 500));
  }

  try {
    const token = authHeader.split(' ')[1];
    if (!token) {
      return next(new AppError('Not authorized, no token', 401));
    }

    const decoded = jwt.verify(token, secret) as { id: string };
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return next(new AppError('Not authorized, user not found', 401));
    }

    req.user = user;
    return next();
  } catch (error) {
    logger.warn('jwt_verify_failed', {
      requestId: req.requestId,
      err: error instanceof Error ? error.name : 'unknown',
    });
    return next(new AppError('Not authorized, token failed', 401));
  }
};
