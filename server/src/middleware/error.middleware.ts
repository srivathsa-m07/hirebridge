import { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { AppError } from '../utils/appError';
import { sendError } from '../utils/response';
import { logger } from '../utils/logger';

type MongoLikeError = Error & { code?: number; name?: string };

export const errorHandler = (
  err: Error | AppError | multer.MulterError,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  let statusCode = 500;
  let message = err.message || 'Internal Server Error';

  if (err instanceof AppError) {
    statusCode = err.statusCode;
  } else if (err instanceof multer.MulterError) {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Resume file exceeds maximum allowed size';
    } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      message = 'Unexpected file field';
    } else {
      message = err.message || 'Upload error';
    }
  } else {
    const mongoErr = err as MongoLikeError;
    if (mongoErr.name === 'ValidationError') {
      statusCode = 400;
      message = 'Validation Error: ' + mongoErr.message;
    } else if (mongoErr.name === 'CastError') {
      statusCode = 400;
      message = 'Invalid ID format';
    } else if (mongoErr.code === 11000) {
      statusCode = 400;
      message = 'Duplicate field value entered';
    }
  }

  logger.error('request_failed', {
    requestId: req.requestId,
    path: req.path,
    method: req.method,
    statusCode,
    errName: err.name,
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  });

  sendError(res, message, statusCode);
};
