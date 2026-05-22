import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/appError';
import { isNonEmptyString, isValidMongoObjectId } from '../utils/validation';

const MAX_SCORE_MAGNITUDE = 1_000_000;

export const validateApplication = (req: Request, res: Response, next: NextFunction) => {
  const { jobId } = req.body;
  if (!isNonEmptyString(jobId)) return next(new AppError('Job ID is required', 400));
  if (!isValidMongoObjectId(jobId)) return next(new AppError('Invalid ID format', 400));
  next();
};

export const validateScoreRound = (req: Request, res: Response, next: NextFunction) => {
  const { applicationId, round, score } = req.body;
  if (!isNonEmptyString(applicationId)) return next(new AppError('Application ID is required', 400));
  if (!isValidMongoObjectId(applicationId)) return next(new AppError('Invalid ID format', 400));
  if (!isNonEmptyString(round)) return next(new AppError('Round name is required', 400));
  if (typeof score !== 'number' || Number.isNaN(score)) return next(new AppError('Score must be a valid number', 400));
  if (score < 0 || score > MAX_SCORE_MAGNITUDE) {
    return next(new AppError(`Score must be between 0 and ${MAX_SCORE_MAGNITUDE}`, 400));
  }
  next();
};

export const validateProcessRound = (req: Request, res: Response, next: NextFunction) => {
  const { jobId, nextStage, isFinalRound, totalRounds, currentRoundIndex } = req.body;
  if (!isNonEmptyString(jobId)) return next(new AppError('Job ID is required', 400));
  if (!isValidMongoObjectId(jobId)) return next(new AppError('Invalid ID format', 400));
  if (!isNonEmptyString(nextStage)) return next(new AppError('Next stage is required', 400));
  if (typeof isFinalRound !== 'boolean') return next(new AppError('isFinalRound must be a boolean', 400));
  if (typeof totalRounds !== 'number' || Number.isNaN(totalRounds)) return next(new AppError('Total rounds must be a valid number', 400));
  if (typeof currentRoundIndex !== 'number' || Number.isNaN(currentRoundIndex)) return next(new AppError('Current round index must be a valid number', 400));
  next();
};

export const validateFeedback = (req: Request, res: Response, next: NextFunction) => {
  const { applicationId, feedback } = req.body;
  if (!isNonEmptyString(applicationId)) return next(new AppError('Application ID is required', 400));
  if (!isValidMongoObjectId(applicationId)) return next(new AppError('Invalid ID format', 400));
  if (feedback !== undefined && typeof feedback !== 'string') return next(new AppError('Feedback must be a string', 400));
  if (typeof feedback === 'string' && feedback.length > 5000) {
    return next(new AppError('Feedback must not exceed 5000 characters', 400));
  }
  next();
};

export const validateCompletePipeline = (req: Request, res: Response, next: NextFunction) => {
  const { jobId, finalStage } = req.body;
  if (!isNonEmptyString(jobId)) return next(new AppError('Job ID is required', 400));
  if (!isValidMongoObjectId(jobId)) return next(new AppError('Invalid ID format', 400));
  if (!isNonEmptyString(finalStage)) return next(new AppError('Final stage is required', 400));
  next();
};
