import { Response } from 'express';
import { AuthRequest } from '../types/auth';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../utils/appError';
import { sendSuccess } from '../utils/response';
import notificationService from '../services/notification.service';

export const listNotifications = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const category = req.query.category ? String(req.query.category) : undefined;
  const unreadOnly = req.query.unreadOnly === 'true';
  const limit = req.query.limit ? parseInt(String(req.query.limit), 10) : 40;
  const items = await notificationService.listForUser(req.user._id.toString(), {
    category,
    unreadOnly,
    limit,
  });
  sendSuccess(res, items, 'Notifications retrieved');
});

export const getUnreadCount = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  const count = await notificationService.unreadCount(req.user._id.toString());
  sendSuccess(res, { count }, 'Unread count');
});

export const markNotificationRead = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  await notificationService.markRead(req.user._id.toString(), String(req.params.id));
  sendSuccess(res, { ok: true }, 'Marked as read');
});

export const markAllNotificationsRead = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) throw new AppError('Not authorized', 401);
  await notificationService.markAllRead(req.user._id.toString());
  sendSuccess(res, { ok: true }, 'All marked read');
});
