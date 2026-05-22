import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types/auth';
import { AppError } from '../utils/appError';
import { hasPermission, isRecruiterFamily, Permission } from '../types/rbac';

/** Allow any recruiter-family role (backward compatible with `recruiter`). */
export const requireRecruiterAccess = (req: AuthRequest, _res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError('Not authorized', 401));
  if (!isRecruiterFamily(req.user.role)) {
    return next(new AppError('Recruiter access required', 403));
  }
  next();
};

export const requirePermission = (permission: Permission) => {
  return (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.user) return next(new AppError('Not authorized', 401));
    if (!hasPermission(req.user.role, permission)) {
      return next(new AppError(`Permission denied: ${permission}`, 403));
    }
    next();
  };
};
