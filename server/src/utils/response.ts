import { Response } from 'express';

export interface APIResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

/**
 * Send a standardized success response
 */
export const sendSuccess = <T>(
  res: Response,
  data: T,
  message: string = 'Request successful',
  statusCode: number = 200
): void => {
  res.status(statusCode).json({
    success: true,
    message,
    data,
  } as APIResponse<T>);
};

/**
 * Send a standardized error response (used by error middleware)
 */
export const sendError = (
  res: Response,
  message: string = 'Internal Server Error',
  statusCode: number = 500
): void => {
  res.status(statusCode).json({
    success: false,
    message,
    data: null,
  } as APIResponse);
};
