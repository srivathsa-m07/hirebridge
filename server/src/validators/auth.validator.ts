import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/appError';
import { isNonEmptyString, isValidEmail } from '../utils/validation';

export const validateSignup = (req: Request, res: Response, next: NextFunction) => {
  const { name, email, password, role } = req.body;

  if (!isNonEmptyString(name)) return next(new AppError('Name is required', 400));
  if (name.trim().length < 2) return next(new AppError('Name must be at least 2 characters', 400));
  if (name.trim().length > 100) return next(new AppError('Name must not exceed 100 characters', 400));

  if (!isNonEmptyString(email)) return next(new AppError('Email is required', 400));
  if (!isValidEmail(email)) return next(new AppError('Invalid email format', 400));

  if (!isNonEmptyString(password)) return next(new AppError('Password is required', 400));
  if (password.length < 6) return next(new AppError('Password must be at least 6 characters', 400));
  if (password.length > 50) return next(new AppError('Password must not exceed 50 characters', 400));

  if (role !== 'student' && role !== 'recruiter') {
    return next(new AppError('Role must be either student or recruiter', 400));
  }

  next();
};

export const validateLogin = (req: Request, res: Response, next: NextFunction) => {
  const { email, password } = req.body;

  if (!isNonEmptyString(email)) return next(new AppError('Email is required', 400));
  if (!isValidEmail(email)) return next(new AppError('Invalid email format', 400));

  if (!isNonEmptyString(password)) return next(new AppError('Password is required', 400));

  next();
};

export const validateChangePassword = (req: Request, res: Response, next: NextFunction) => {
  const { oldPassword, newPassword } = req.body;

  if (!isNonEmptyString(oldPassword)) return next(new AppError('Current password is required', 400));
  if (!isNonEmptyString(newPassword)) return next(new AppError('New password is required', 400));
  if (newPassword.length < 6) return next(new AppError('New password must be at least 6 characters', 400));
  if (newPassword.length > 50) return next(new AppError('New password must not exceed 50 characters', 400));
  if (oldPassword === newPassword) return next(new AppError('New password must be different from current password', 400));

  next();
};
