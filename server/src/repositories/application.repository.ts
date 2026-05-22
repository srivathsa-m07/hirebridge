import mongoose from 'mongoose';
import Application, { IApplication } from '../models/application.model';

const PIPELINE_STUDENT_FIELDS =
  'name email cgpa skills resumeText education certifications projects github linkedin experience achievements resumeAnalysis resumeIntegrity';

export class ApplicationRepository {
  async findAll(
    query: Record<string, unknown> = {},
    populate = false,
    opts?: { limit?: number; skip?: number; lean?: boolean }
  ): Promise<IApplication[]> {
    let queryBuilder = Application.find(query).sort({ totalScore: -1, atsScore: -1, createdAt: -1 });
    if (opts?.skip) queryBuilder = queryBuilder.skip(opts.skip);
    if (opts?.limit) queryBuilder = queryBuilder.limit(Math.min(opts.limit, 200));
    if (opts?.lean) queryBuilder = queryBuilder.lean() as typeof queryBuilder;
    if (populate) {
      return queryBuilder
        .populate('studentId', PIPELINE_STUDENT_FIELDS)
        .populate('jobId', 'title company location skillsRequired rounds positions pipelineCompleted recruiterId');
    }
    return queryBuilder;
  }

  /** Lean aggregation for recruiter dashboard metrics — avoids loading full documents */
  async aggregateRecruiterMetrics(jobIds: mongoose.Types.ObjectId[]) {
    if (jobIds.length === 0) {
      return { total: 0, qualified: 0, selected: 0, byStage: [] as { stage: string; count: number }[] };
    }
    const [totals, byStage] = await Promise.all([
      Application.aggregate([
        { $match: { jobId: { $in: jobIds } } },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            qualified: {
              $sum: {
                $cond: [
                  { $and: [{ $ne: ['$stage', 'Rejected'] }, { $ne: ['$stage', 'Applied'] }] },
                  1,
                  0,
                ],
              },
            },
            selected: { $sum: { $cond: [{ $eq: ['$stage', 'Selected'] }, 1, 0] } },
          },
        },
      ]),
      Application.aggregate([
        { $match: { jobId: { $in: jobIds } } },
        { $group: { _id: '$stage', count: { $sum: 1 } } },
        { $project: { stage: '$_id', count: 1, _id: 0 } },
      ]),
    ]);

    const t = totals[0] || { total: 0, qualified: 0, selected: 0 };
    return {
      total: t.total as number,
      qualified: t.qualified as number,
      selected: t.selected as number,
      byStage: byStage as { stage: string; count: number }[],
    };
  }

  async findById(id: string): Promise<IApplication | null> {
    return Application.findById(id);
  }

  async findOne(query: any): Promise<IApplication | null> {
    return Application.findOne(query);
  }

  async create(applicationData: Partial<IApplication>): Promise<IApplication> {
    return Application.create(applicationData);
  }

  async update(id: string, applicationData: Partial<IApplication>): Promise<IApplication | null> {
    return Application.findByIdAndUpdate(id, applicationData, { new: true });
  }

  async updateMany(filter: any, updateData: any) {
    return Application.updateMany(filter, updateData);
  }

  async findByStudentAndJob(studentId: string, jobId: string): Promise<IApplication | null> {
    return Application.findOne({ studentId, jobId });
  }

  async findByJob(jobId: string): Promise<IApplication[]> {
    return Application.find({ jobId }).populate('studentId').sort({ atsScore: -1 });
  }
}

export default new ApplicationRepository();
