import Job, { IJob } from '../models/job.model';

export class JobRepository {
  async findAll(query: Record<string, unknown> = {}): Promise<IJob[]> {
    return Job.find(query).sort({ createdAt: -1 });
  }

  async findById(id: string): Promise<IJob | null> {
    return Job.findById(id);
  }

  async create(jobData: Partial<IJob>): Promise<IJob> {
    return Job.create(jobData);
  }

  async update(id: string, jobData: Partial<IJob>): Promise<IJob | null> {
    return Job.findByIdAndUpdate(id, jobData, { new: true });
  }

  async delete(id: string): Promise<IJob | null> {
    return Job.findByIdAndDelete(id);
  }

  async findByRecruiter(recruiterId: string): Promise<IJob[]> {
    return Job.find({ recruiterId }).sort({ createdAt: -1 });
  }
}

export default new JobRepository();
