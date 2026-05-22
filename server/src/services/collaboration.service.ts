import applicationRepository from '../repositories/application.repository';
import jobRepository from '../repositories/job.repository';
import { AppError } from '../utils/appError';
import auditService from './audit.service';
import notificationService from './notification.service';

export class CollaborationService {
  async addComment(
    user: { _id: { toString(): string }; name: string; role: string },
    applicationId: string,
    content: string
  ) {
    const application = await applicationRepository.findById(applicationId);
    if (!application) throw new AppError('Application not found', 404);

    const job = await jobRepository.findById(application.jobId.toString());
    if (!job) throw new AppError('Job not found', 404);

    const comment = {
      authorId: user._id.toString(),
      authorName: user.name,
      authorRole: user.role,
      content: content.trim().slice(0, 2000),
      createdAt: new Date(),
    };

    application.collaborationComments = application.collaborationComments ?? [];
    application.collaborationComments.push(comment);
    await application.save();

    const ownerId = job.recruiterId.toString();
    if (ownerId !== user._id.toString()) {
      await notificationService.create(
        ownerId,
        'collaboration_comment',
        'New team comment',
        `${user.name} commented on a candidate for ${job.title}.`,
        { applicationId, jobId: job._id.toString() },
        'collaboration',
        'normal'
      );
    }

    await auditService.log(user as any, 'collaboration.comment', 'application', applicationId);

    return { comments: application.collaborationComments };
  }

  async getComments(applicationId: string) {
    const application = await applicationRepository.findById(applicationId);
    if (!application) throw new AppError('Application not found', 404);
    return application.collaborationComments ?? [];
  }
}

export default new CollaborationService();
