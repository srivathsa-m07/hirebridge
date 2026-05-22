import mongoose from 'mongoose';
import jobRepository from '../repositories/job.repository';
import applicationRepository from '../repositories/application.repository';
import { normalizeJob } from '../utils/job.util';
import cacheService from './cache.service';
import { logger } from '../utils/logger';

export class RecruiterService {
  async getStats(recruiterId: string) {
    const start = Date.now();
    const result = await cacheService.getOrSet(
      `recruiter:stats:${recruiterId}`,
      120,
      async () => {
        const recruiterJobs = await jobRepository.findByRecruiter(recruiterId);
        const jobIds = recruiterJobs.map((j) => j._id as mongoose.Types.ObjectId);
        const openings = recruiterJobs.filter((j) => j.status === 'active').length;

        const metrics = await applicationRepository.aggregateRecruiterMetrics(jobIds);
        const applicants = metrics.total;
        const qualified = metrics.qualified;
        const selected = metrics.selected;
        const selectionRatio =
          applicants > 0 ? `${((selected / applicants) * 100).toFixed(1)}%` : '0%';

        const stageOrder = [
          'Applied',
          ...new Set(recruiterJobs.flatMap((j) => j.rounds?.map((r) => r.title) ?? [])),
          'Selected',
          'Rejected',
        ];
        const stageCountMap = new Map(metrics.byStage.map((s) => [s.stage, s.count]));
        const stageCounts = stageOrder.map((stage) => stageCountMap.get(stage) ?? 0);
        const maxCount = Math.max(...stageCounts, 1);

        const pipeline = stageOrder
          .filter((_, i) => stageCounts[i] > 0)
          .map((stage) => ({
            stage,
            count: stageCounts[stageOrder.indexOf(stage)],
            pct: Math.round((stageCounts[stageOrder.indexOf(stage)] / maxCount) * 100),
          }));

        return {
          metrics: { openings, applicants, qualified, selectionRatio },
          pipeline,
        };
      }
    );
    logger.perf('recruiter_stats', { recruiterId, durationMs: Date.now() - start });
    return result;
  }

  async getJobs(recruiterId: string) {
    return cacheService.getOrSet(`recruiter:jobs:${recruiterId}`, 60, async () => {
      const jobs = await jobRepository.findByRecruiter(recruiterId);
      return jobs.map(normalizeJob);
    });
  }

  async invalidateCache(recruiterId: string, jobId?: string) {
    await cacheService.del(`recruiter:stats:${recruiterId}`);
    await cacheService.del(`recruiter:jobs:${recruiterId}`);
    if (jobId) {
      await cacheService.del(`job:insights:${jobId}`);
    }
  }
}

export default new RecruiterService();
