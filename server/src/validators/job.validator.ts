import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/appError';
import { isNonEmptyString } from '../utils/validation';

export const validateJobCreation = (req: Request, res: Response, next: NextFunction) => {
  const { title, description, location, salary, type, skillsRequired, minCGPA, positions, deadline, rounds } = req.body;

  // Title
  if (!isNonEmptyString(title)) return next(new AppError('Job title is required', 400));
  if (title.trim().length < 3) return next(new AppError('Job title must be at least 3 characters', 400));
  if (title.trim().length > 200) return next(new AppError('Job title must not exceed 200 characters', 400));

  // Description (optional but if provided, check it)
  if (description !== undefined && description !== null && !isNonEmptyString(description)) {
    return next(new AppError('Job description must not be empty if provided', 400));
  }

  // Location (optional)
  if (location !== undefined && location !== null && !isNonEmptyString(location)) {
    return next(new AppError('Location must not be empty if provided', 400));
  }

  // Salary (optional)
  if (salary !== undefined && salary !== null && !isNonEmptyString(salary)) {
    return next(new AppError('Salary must not be empty if provided', 400));
  }

  // Type (optional)
  if (type !== undefined && type !== null) {
    const validTypes = ['Full-time', 'Part-time', 'Contract', 'Internship'];
    if (!validTypes.includes(type)) {
      return next(new AppError(`Job type must be one of: ${validTypes.join(', ')}`, 400));
    }
  }

  // Skills Required
  if (skillsRequired !== undefined) {
    if (!Array.isArray(skillsRequired)) return next(new AppError('Skills required must be an array', 400));
    if (skillsRequired.length > 20) return next(new AppError('Maximum 20 skills allowed', 400));
    if (!skillsRequired.every((s: any) => isNonEmptyString(s))) {
      return next(new AppError('All skills must be non-empty strings', 400));
    }
  }

  // Min CGPA
  if (minCGPA !== undefined && minCGPA !== null) {
    if (typeof minCGPA !== 'number') return next(new AppError('Min CGPA must be a number', 400));
    if (minCGPA < 0 || minCGPA > 10) return next(new AppError('Min CGPA must be between 0 and 10', 400));
  }

  // Positions
  if (positions !== undefined && positions !== null) {
    if (typeof positions !== 'number') return next(new AppError('Positions must be a number', 400));
    if (positions < 1 || positions > 1000) return next(new AppError('Positions must be between 1 and 1000', 400));
  }

  // Deadline (optional)
  if (deadline !== undefined && deadline !== null && !isNonEmptyString(deadline)) {
    return next(new AppError('Deadline must not be empty if provided', 400));
  }

  // Rounds (optional but if provided, validate)
  if (rounds !== undefined && rounds !== null) {
    if (!Array.isArray(rounds)) return next(new AppError('Rounds must be an array', 400));
    if (rounds.length > 10) return next(new AppError('Maximum 10 rounds allowed', 400));
    
    for (let i = 0; i < rounds.length; i++) {
      const round = rounds[i];
      if (!isNonEmptyString(round.title)) {
        return next(new AppError(`Round ${i + 1}: Title is required`, 400));
      }
      if (round.maxScore !== undefined && (typeof round.maxScore !== 'number' || round.maxScore < 1)) {
        return next(new AppError(`Round ${i + 1}: Max score must be a positive number`, 400));
      }
    }
  }

  next();
};
