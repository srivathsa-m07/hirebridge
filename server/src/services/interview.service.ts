import mongoose from 'mongoose';
import Interview from '../models/interview.model';
import applicationRepository from '../repositories/application.repository';
import jobRepository from '../repositories/job.repository';
import userRepository from '../repositories/user.repository';
import { AppError } from '../utils/appError';
import notificationService from './notification.service';
import auditService from './audit.service';
import emailService from './email.service';

export class InterviewService {
  async schedule(
    recruiter: { _id: { toString(): string }; name: string; role: string },
    data: {
      applicationId: string;
      interviewerName: string;
      slotStart: string;
      slotEnd: string;
      meetingLink?: string;
    }
  ) {
    const application = await applicationRepository.findById(data.applicationId);
    if (!application) throw new AppError('Application not found', 404);

    const job = await jobRepository.findById(application.jobId.toString());
    if (!job || job.recruiterId.toString() !== recruiter._id.toString()) {
      throw new AppError('Not authorized for this application', 403);
    }

    const interview = await Interview.create({
      applicationId: application._id,
      jobId: application.jobId,
      studentId: application.studentId,
      recruiterId: new mongoose.Types.ObjectId(recruiter._id.toString()),
      interviewerName: data.interviewerName.slice(0, 120),
      slotStart: new Date(data.slotStart),
      slotEnd: new Date(data.slotEnd),
      meetingLink: (data.meetingLink || '').slice(0, 500),
      status: 'scheduled',
    });

    const student = await userRepository.findById(application.studentId.toString());
    if (student) {
      await notificationService.create(
        student._id.toString(),
        'interview_scheduled',
        'Interview scheduled',
        `Interview for ${job.title} on ${new Date(data.slotStart).toLocaleString()}.`,
        {
          jobId: String(job._id),
          applicationId: String(application._id),
          interviewId: String(interview._id),
        },
        'interview',
        'high'
      );
      if (student.email) {
        await emailService.send('shortlisted', student.email, {
          name: student.name,
          jobTitle: job.title,
          company: job.company || 'HireBridge',
          stage: `Interview: ${new Date(data.slotStart).toLocaleString()}`,
        });
      }
    }

    await auditService.log(recruiter as any, 'interview.scheduled', 'interview', interview._id.toString(), {
      applicationId: data.applicationId,
    });

    return this.normalize(interview, student?.name, job.title);
  }

  async listForRecruiter(recruiterId: string, jobId?: string) {
    const query: Record<string, unknown> = { recruiterId };
    if (jobId) query.jobId = jobId;
    const items = await Interview.find(query).sort({ slotStart: 1 }).limit(100);
    return Promise.all(
      items.map(async (i) => {
        const student = await userRepository.findById(i.studentId.toString());
        const job = await jobRepository.findById(i.jobId.toString());
        return this.normalize(i, student?.name, job?.title);
      })
    );
  }

  async listForStudent(studentId: string) {
    const items = await Interview.find({ studentId }).sort({ slotStart: 1 }).limit(50);
    return Promise.all(
      items.map(async (i) => {
        const job = await jobRepository.findById(i.jobId.toString());
        return this.normalize(i, undefined, job?.title);
      })
    );
  }

  async updateStatus(
    recruiterId: string,
    interviewId: string,
    status: 'scheduled' | 'completed' | 'cancelled' | 'no_show'
  ) {
    const interview = await Interview.findById(interviewId);
    if (!interview || interview.recruiterId.toString() !== recruiterId) {
      throw new AppError('Interview not found', 404);
    }
    interview.status = status;
    await interview.save();
    return this.normalize(interview);
  }

  private normalize(interview: any, studentName?: string, jobTitle?: string) {
    return {
      id: interview._id.toString(),
      applicationId: interview.applicationId.toString(),
      jobId: interview.jobId.toString(),
      studentId: interview.studentId.toString(),
      studentName: studentName ?? '',
      jobTitle: jobTitle ?? '',
      interviewerName: interview.interviewerName,
      slotStart: interview.slotStart,
      slotEnd: interview.slotEnd,
      meetingLink: interview.meetingLink,
      status: interview.status,
      notes: interview.notes,
    };
  }
}

export default new InterviewService();
