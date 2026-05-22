import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types/auth';
import { AppError } from '../utils/appError';
import { RECRUITER_FAMILY } from '../types/rbac';

const RECRUITER_EXPANDED = [...RECRUITER_FAMILY];

function expandRoles(roles: string[]): string[] {
  const out = new Set<string>();
  for (const r of roles) {
    if (r === 'recruiter') {
      RECRUITER_EXPANDED.forEach((x) => out.add(x));
    } else {
      out.add(r);
    }
  }
  return [...out];
}

/**
 * Middleware to check if user has specific role(s).
 * `recruiter` matches all recruiter-family roles for backward compatibility.
 */
export const authorize = (allowedRoles: string | string[]) => {
  return (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError('Not authorized', 401));
    }

    const raw = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
    const roles = expandRoles(raw);

    if (!roles.includes(req.user.role)) {
      return next(new AppError(`Access denied. Required roles: ${raw.join(', ')}`, 403));
    }

    next();
  };
};
