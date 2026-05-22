import Notification, { NotificationCategory, NotificationPriority } from '../models/notification.model';
import { getIO } from '../config/socket';

function inferCategory(type: string): NotificationCategory {
  if (type.includes('interview')) return 'interview';
  if (type.includes('collaboration')) return 'collaboration';
  if (['rejected', 'selected', 'stage_update', 'shortlisted'].includes(type)) return 'pipeline';
  if (['application_received', 'new_application'].includes(type)) return 'application';
  return 'system';
}

export class NotificationService {
  async create(
    userId: string,
    type: string,
    title: string,
    message: string,
    meta?: Record<string, string>,
    category?: NotificationCategory,
    priority: NotificationPriority = 'normal'
  ) {
    const doc = await Notification.create({
      userId,
      type,
      category: category ?? inferCategory(type),
      priority,
      title,
      message,
      meta: meta ?? {},
    });
    try {
      const io = getIO();
      io?.to(`user:${userId}`).emit('notification', {
        id: doc._id.toString(),
        type,
        category: doc.category,
        priority: doc.priority,
        title,
        message,
        meta,
        read: false,
        createdAt: doc.createdAt,
      });
    } catch {
      /* socket optional */
    }
    return doc;
  }

  async listForUser(userId: string, opts?: { limit?: number; category?: string; unreadOnly?: boolean }) {
    const limit = Math.min(opts?.limit ?? 40, 100);
    const query: Record<string, unknown> = { userId };
    if (opts?.category) query.category = opts.category;
    if (opts?.unreadOnly) query.read = false;
    return Notification.find(query)
      .select('type category priority title message read meta createdAt')
      .sort({ read: 1, createdAt: -1 })
      .limit(limit)
      .lean();
  }

  async markRead(userId: string, notificationId: string) {
    return Notification.findOneAndUpdate(
      { _id: notificationId, userId },
      { read: true },
      { new: true }
    );
  }

  async markAllRead(userId: string) {
    await Notification.updateMany({ userId, read: false }, { read: true });
  }

  async unreadCount(userId: string) {
    return Notification.countDocuments({ userId, read: false });
  }
}

export default new NotificationService();
