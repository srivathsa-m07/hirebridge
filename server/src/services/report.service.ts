import applicationRepository from '../repositories/application.repository';
import jobRepository from '../repositories/job.repository';
import userRepository from '../repositories/user.repository';
import { AppError } from '../utils/appError';

export class ReportService {
  async pipelineReport(jobId: string, recruiterId: string) {
    const job = await jobRepository.findById(jobId);
    if (!job || job.recruiterId.toString() !== recruiterId) {
      throw new AppError('Job not found', 404);
    }

    const apps = await applicationRepository.findAll({ jobId }, true);
    const stageGroups: Record<string, number> = {};
    for (const a of apps) {
      stageGroups[a.stage] = (stageGroups[a.stage] || 0) + 1;
    }

    return {
      jobTitle: job.title,
      company: job.company,
      generatedAt: new Date().toISOString(),
      totalApplicants: apps.length,
      stageBreakdown: stageGroups,
      selected: apps.filter((a) => a.stage === 'Selected').length,
      rejected: apps.filter((a) => a.stage === 'Rejected').length,
      averageAts:
        apps.length > 0
          ? parseFloat((apps.reduce((s, a) => s + a.atsScore, 0) / apps.length).toFixed(2))
          : 0,
    };
  }

  async candidateEvaluationReport(applicationId: string, recruiterId: string) {
    const app = await applicationRepository.findById(applicationId);
    if (!app) throw new AppError('Application not found', 404);
    const job = await jobRepository.findById(app.jobId.toString());
    if (!job || job.recruiterId.toString() !== recruiterId) {
      throw new AppError('Not authorized', 403);
    }
    const student = await userRepository.findById(app.studentId.toString());

    return {
      generatedAt: new Date().toISOString(),
      jobTitle: job.title,
      candidate: {
        name: student?.name,
        email: student?.email,
        skills: student?.skills,
        education: student?.education,
        cgpa: student?.cgpa,
        resumeIntegrity: student?.resumeIntegrity,
      },
      evaluation: {
        atsScore: app.atsScore,
        totalScore: app.totalScore,
        stage: app.stage,
        roundScores: app.roundScores,
        feedback: app.feedback,
        jobMatchInsights: app.jobMatchInsights,
        recruiterNotes: app.recruiterNotes,
        decisionHistory: app.decisionHistory,
      },
    };
  }

  toCsv(rows: Record<string, unknown>[], columns: string[]): string {
    const header = columns.join(',');
    const lines = rows.map((row) =>
      columns
        .map((col) => {
          const val = row[col];
          const str = val == null ? '' : String(val);
          return `"${str.replace(/"/g, '""')}"`;
        })
        .join(',')
    );
    return [header, ...lines].join('\n');
  }

  async exportPipelineCsv(jobId: string, recruiterId: string): Promise<string> {
    const job = await jobRepository.findById(jobId);
    if (!job || job.recruiterId.toString() !== recruiterId) {
      throw new AppError('Job not found', 404);
    }
    const apps = await applicationRepository.findAll({ jobId }, true);
    const rows = await Promise.all(
      apps.map(async (a) => {
        const student = a.studentId as any;
        const name = typeof student === 'object' && student?.name ? student.name : '';
        const email = typeof student === 'object' && student?.email ? student.email : '';
        return {
          name,
          email,
          stage: a.stage,
          atsScore: a.atsScore,
          totalScore: a.totalScore,
        };
      })
    );
    return this.toCsv(rows, ['name', 'email', 'stage', 'atsScore', 'totalScore']);
  }
}

export default new ReportService();
