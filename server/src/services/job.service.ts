import jobRepository from '../repositories/job.repository';
import userRepository from '../repositories/user.repository';
import { normalizeJob } from '../utils/job.util';
import { IJob } from '../models/job.model';
import { AppError } from '../utils/appError';

export class JobService {
  async createJob(jobData: any, recruiter: any) {
    const { title, company } = jobData;
    if (!title) throw new AppError('Job title is required', 400);

    const job = await jobRepository.create({
      ...jobData,
      company: company || recruiter.name,
      recruiterId: recruiter._id,
    });

    return normalizeJob(job);
  }

  async getJobsForUser(user: any) {
    const jobs = await jobRepository.findAll({ status: 'active' });

    if (user.role !== 'student') {
      return jobs.map(normalizeJob);
    }

    const student = await userRepository.findById(user._id);
    const studentCgpa = student?.cgpa || 0;
    const studentSkills = (student?.skills || []).map((s) => s.toLowerCase());

    const eligible = jobs.filter((job: IJob) => {
      if (studentCgpa < job.minCGPA) return false;
      const skillsReq = job.skillsRequired ?? [];
      if (skillsReq.length > 0) {
        const required = skillsReq.map((s) => s.toLowerCase());
        const matched = required.filter((r) => studentSkills.includes(r)).length;
        if (matched / required.length < 0.6) return false;
      }
      return true;
    });

    return eligible.map(normalizeJob);
  }

  async getJobById(id: string) {
    const job = await jobRepository.findById(id);
    if (!job) throw new AppError('Job not found', 404);
    return normalizeJob(job);
  }
}

export default new JobService();
