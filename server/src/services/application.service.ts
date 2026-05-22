import applicationRepository from '../repositories/application.repository';
import jobRepository from '../repositories/job.repository';
import userRepository from '../repositories/user.repository';
import {
  calcAtsScore,
  normalizeToPipelineCandidate,
  normalizeToStudentApplication,
} from '../utils/application.util';
import { AppError } from '../utils/appError';
import aiInsightsService from './aiInsights.service';
import emailService from './email.service';
import notificationService from './notification.service';
import auditService from './audit.service';
import recruiterService from './recruiter.service';
import cacheService from './cache.service';
import { isRecruiterFamily } from '../types/rbac';
import { logger } from '../utils/logger';

export class ApplicationService {
  async applyToJob(studentId: string, jobId: string) {
    const job = await jobRepository.findById(jobId);
    if (!job) throw new AppError('Job not found', 404);

    const existing = await applicationRepository.findByStudentAndJob(studentId, jobId);
    if (existing) throw new AppError('Already applied to this job', 400);

    const student = await userRepository.findById(studentId);
    const atsScore = calcAtsScore(student || ({} as any), job);

    const created = await applicationRepository.create({
      studentId: studentId as any,
      jobId: jobId as any,
      atsScore,
      totalScore: atsScore,
      stage: 'Applied',
    });

    try {
      if (process.env.GEMINI_API_KEY && student && job) {
        const snippet = (student.resumeText || '').slice(0, 12000);
        const insights = await aiInsightsService.buildJobMatchInsights(
          job,
          snippet,
          student.skills || [],
          student.cgpa ?? 0,
          atsScore
        );
        if (insights) {
          await applicationRepository.update(created._id.toString(), { jobMatchInsights: insights });
        }
      }
    } catch (e) {
      logger.warn('job_match_ai_skipped', {
        applicationId: created._id?.toString(),
        err: e instanceof Error ? e.message : String(e),
      });
    }

    try {
      if (student?.email && job) {
        await emailService.send('application_received', student.email, {
          name: student.name,
          jobTitle: job.title,
          company: job.company || 'HireBridge',
          atsScore: String(atsScore),
        });
        await notificationService.create(
          studentId,
          'application_received',
          'Application submitted',
          `Your application for ${job.title} was received.`,
          { jobId, applicationId: created._id.toString() }
        );
        const recruiterId = job.recruiterId?.toString();
        if (recruiterId) {
          await notificationService.create(
            recruiterId,
            'new_application',
            'New application',
            `${student.name} applied to ${job.title}.`,
            { jobId, applicationId: created._id.toString() }
          );
        }
      }
    } catch (e) {
      logger.warn('apply_side_effects_skipped', { err: e instanceof Error ? e.message : String(e) });
    }

    if (student) {
      await auditService.log(student, 'application.created', 'application', created._id.toString(), {
        jobId,
      });
    }

    return created;
  }

  async addRecruiterNote(
    applicationId: string,
    recruiter: { _id: { toString(): string }; name: string },
    content: string,
    concern = false
  ) {
    const application = await applicationRepository.findById(applicationId);
    if (!application) throw new AppError('Application not found', 404);
    const job = await jobRepository.findById(application.jobId.toString());
    if (!job || job.recruiterId.toString() !== recruiter._id.toString()) {
      throw new AppError('Not authorized for this application', 403);
    }
    const note = {
      authorId: recruiter._id.toString(),
      authorName: recruiter.name,
      content: content.trim().slice(0, 2000),
      concern,
      createdAt: new Date(),
    };
    application.recruiterNotes = application.recruiterNotes ?? [];
    application.recruiterNotes.push(note);
    await application.save();
    await auditService.log(recruiter as any, 'recruiter.note_added', 'application', applicationId);
    return { notes: application.recruiterNotes };
  }

  async addDecisionHistory(
    applicationId: string,
    recruiter: { _id: { toString(): string }; name: string },
    action: string,
    stage: string,
    note = ''
  ) {
    const application = await applicationRepository.findById(applicationId);
    if (!application) throw new AppError('Application not found', 404);
    const job = await jobRepository.findById(application.jobId.toString());
    if (!job || job.recruiterId.toString() !== recruiter._id.toString()) {
      throw new AppError('Not authorized for this application', 403);
    }
    const entry = {
      action,
      stage,
      note: note.slice(0, 1000),
      recruiterId: recruiter._id.toString(),
      recruiterName: recruiter.name,
      createdAt: new Date(),
    };
    application.decisionHistory = application.decisionHistory ?? [];
    application.decisionHistory.push(entry);
    await application.save();
    const auditAction =
      action.toLowerCase().includes('reject')
        ? 'candidate.rejected'
        : action.toLowerCase().includes('shortlist')
          ? 'candidate.shortlisted'
          : 'recruiter.decision_recorded';
    await auditService.log(recruiter as any, auditAction, 'application', applicationId, { action, stage });
    return { decisionHistory: application.decisionHistory };
  }

  private async notifyStageChange(app: any, stage: string, job: any) {
    const student = await userRepository.findById(app.studentId.toString());
    if (!student?.email || !job) return;
    const ctx = {
      name: student.name,
      jobTitle: job.title,
      company: job.company || 'HireBridge',
      stage,
    };
    if (stage === 'Rejected') {
      await emailService.send('rejected', student.email, ctx);
      await notificationService.create(
        student._id.toString(),
        'rejected',
        'Application update',
        `Update on your application for ${job.title}.`,
        { jobId: job._id.toString(), applicationId: app._id.toString() }
      );
    } else if (stage === 'Selected') {
      await emailService.send('selected', student.email, ctx);
      await notificationService.create(
        student._id.toString(),
        'selected',
        'Congratulations!',
        `You were selected for ${job.title}.`,
        { jobId: job._id.toString(), applicationId: app._id.toString() }
      );
    } else {
      await emailService.send('shortlisted', student.email, ctx);
      await notificationService.create(
        student._id.toString(),
        'stage_update',
        'Pipeline update',
        `You advanced to ${stage} for ${job.title}.`,
        { jobId: job._id.toString(), applicationId: app._id.toString() }
      );
    }
  }

  async getApplicationsForUser(user: any, opts?: { page?: number; limit?: number; jobId?: string }) {
    const isRecruiter = isRecruiterFamily(user.role);
    const query: Record<string, any> = isRecruiter ? {} : { studentId: user._id };
    if (opts?.jobId) query.jobId = opts.jobId;

    let applications = await applicationRepository.findAll(query, true);

    if (isRecruiter && opts?.page && opts?.limit) {
      const page = Math.max(opts.page, 1);
      const limit = Math.min(Math.max(opts.limit, 1), 200);
      const start = (page - 1) * limit;
      applications = applications.slice(start, start + limit);
    }

    if (isRecruiter) {
      return applications.map(normalizeToPipelineCandidate);
    }
    return applications.map(normalizeToStudentApplication);
  }

  async scoreRound(data: any, actor?: { _id: { toString(): string }; name: string; role: string }) {
    const { applicationId, round, score } = data;
    const application = await applicationRepository.findById(applicationId);
    if (!application) throw new AppError('Application not found', 404);

    const idx = application.roundScores.findIndex((r) => r.round === round);
    if (idx >= 0) {
      application.roundScores[idx].score = score;
    } else {
      application.roundScores.push({ round, score });
    }

    const roundTotal = application.roundScores.reduce((sum, r) => sum + r.score, 0);
    application.totalScore = parseFloat((application.atsScore + roundTotal).toFixed(2));

    await application.save();
    await application.populate(
      'studentId',
      'name email cgpa skills resumeText education projects github linkedin experience achievements resumeAnalysis resumeIntegrity'
    );
    await application.populate('jobId', 'title company location skillsRequired rounds positions pipelineCompleted');

    if (actor) {
      await auditService.log(actor as any, 'pipeline.score_updated', 'application', applicationId, {
        round,
        score,
      });
    }

    return normalizeToPipelineCandidate(application);
  }

  async processRound(data: any) {
    const { jobId, currentStage, nextStage, isFinalRound, totalRounds, currentRoundIndex } = data;

    const stageFilter = currentStage
      ? { jobId, stage: currentStage }
      : { jobId, stage: { $nin: ['Rejected', 'Selected'] } };

    const applications = await applicationRepository.findAll(stageFilter);
    if (applications.length === 0) return { promoted: 0, rejected: 0 };

    const job = await jobRepository.findById(jobId);
    const positions = job?.positions ?? 0;
    const candidateCount = applications.length;

    let promoted: any[] = [];
    let remaining: any[] = [];

    if (candidateCount <= positions) {
      promoted = applications;
      remaining = [];
    } else if (isFinalRound) {
      const topN = applications.slice(0, positions);
      const cutoffScore = topN[topN.length - 1].totalScore;
      promoted = applications.filter((a) => a.totalScore >= cutoffScore);
      remaining = applications.filter((a) => a.totalScore < cutoffScore);
    } else {
      const remainingRounds = (totalRounds ?? 0) - (currentRoundIndex ?? 0);
      const targetCount = Math.ceil(candidateCount * (remainingRounds / (remainingRounds + 1)));
      const topN = applications.slice(0, targetCount);
      const cutoffScore = topN[topN.length - 1].totalScore;
      promoted = applications.filter((a) => a.totalScore >= cutoffScore);
      remaining = applications.filter((a) => a.totalScore < cutoffScore);
    }

    await applicationRepository.updateMany(
      { _id: { $in: promoted.map((a) => a._id) } },
      { stage: nextStage }
    );

    if (!isFinalRound && remaining.length > 0) {
      await applicationRepository.updateMany(
        { _id: { $in: remaining.map((a) => a._id) } },
        { stage: 'Rejected' }
      );
    }

    if (job) {
      for (const app of promoted) {
        try {
          await this.notifyStageChange(app, nextStage, job);
        } catch {
          /* non-blocking */
        }
      }
      if (!isFinalRound) {
        for (const app of remaining) {
          try {
            await this.notifyStageChange(app, 'Rejected', job);
          } catch {
            /* non-blocking */
          }
        }
      }
    }

    await auditService.log(
      { _id: job?._id ?? jobId, name: 'pipeline', role: 'recruiter' } as any,
      'pipeline.round_processed',
      'job',
      jobId,
      { nextStage, promoted: promoted.length, rejected: remaining.length }
    );

    if (job?.recruiterId) {
      await recruiterService.invalidateCache(job.recruiterId.toString(), jobId);
    }

    return { promoted: promoted.length, rejected: isFinalRound ? 0 : remaining.length };
  }

  async saveFeedback(applicationId: string, feedback: string) {
    const application = await applicationRepository.update(applicationId, { feedback: feedback || '' });
    if (!application) throw new AppError('Application not found', 404);
    return { id: application._id.toString(), feedback: application.feedback };
  }

  async completePipeline(jobId: string, finalStage: string) {
    if (finalStage) {
      await applicationRepository.updateMany(
        { jobId, stage: finalStage },
        { stage: 'Rejected' }
      );
    }
    await jobRepository.update(jobId, { pipelineCompleted: true, status: 'closed' });
    const job = await jobRepository.findById(jobId);
    if (job?.recruiterId) {
      await recruiterService.invalidateCache(job.recruiterId.toString(), jobId);
    }
    await cacheService.del(`job:insights:${jobId}`);
    await auditService.log(
      { _id: jobId, name: 'pipeline', role: 'recruiter' } as any,
      'pipeline.completed',
      'job',
      jobId,
      { finalStage }
    );
    return { message: 'Pipeline completed' };
  }
}

export default new ApplicationService();
