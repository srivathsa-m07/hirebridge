import AuditLog from '../models/auditLog.model';
import { IUser } from '../models/user.model';
import { logger } from '../utils/logger';

export type AuditAction =
  | 'auth.login'
  | 'application.created'
  | 'pipeline.score_updated'
  | 'pipeline.round_processed'
  | 'pipeline.completed'
  | 'candidate.rejected'
  | 'candidate.shortlisted'
  | 'recruiter.note_added'
  | 'recruiter.decision_recorded'
  | 'interview.scheduled';

export class AuditService {
  async log(
    user: Pick<IUser, '_id' | 'name' | 'role'>,
    action: AuditAction | string,
    entityType: string,
    entityId: string,
    metadata?: Record<string, unknown>
  ): Promise<void> {
    try {
      await AuditLog.create({
        userId: user._id,
        userName: user.name,
        userRole: user.role,
        action,
        entityType,
        entityId,
        metadata: metadata ?? {},
      });
    } catch (e) {
      logger.warn('audit_log_failed', {
        action,
        err: e instanceof Error ? e.message : String(e),
      });
    }
  }

  async list(filters: {
    entityType?: string;
    entityId?: string;
    userId?: string;
    limit?: number;
    page?: number;
  }) {
    const query: Record<string, unknown> = {};
    if (filters.entityType) query.entityType = filters.entityType;
    if (filters.entityId) query.entityId = filters.entityId;
    if (filters.userId) query.userId = filters.userId;

    const limit = Math.min(filters.limit ?? 50, 100);
    const page = Math.max(filters.page ?? 1, 1);
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      AuditLog.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      AuditLog.countDocuments(query),
    ]);

    return {
      items: items.map((l) => ({
        id: l._id.toString(),
        userName: l.userName,
        userRole: l.userRole,
        action: l.action,
        entityType: l.entityType,
        entityId: l.entityId,
        metadata: l.metadata,
        createdAt: l.createdAt,
      })),
      total,
      page,
      pages: Math.ceil(total / limit) || 1,
    };
  }
}

export default new AuditService();
