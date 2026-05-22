import jobRepository from '../repositories/job.repository';
import applicationRepository from '../repositories/application.repository';
import userRepository from '../repositories/user.repository';
import { AppError } from '../utils/appError';
import { computeProfileStrength } from '../utils/profileStrength.util';
import type {
  BottleneckInsight,
  CompareCandidateResult,
  RecruitmentInsightsPanel,
  ShortlistRecommendation,
  StudentSkillGapReport,
} from '../types/phase3';
import { generateJsonText } from './gemini.client';
import cacheService from './cache.service';
import { logger } from '../utils/logger';

function topSkillsFromApps(apps: { studentId?: { skills?: string[] } }[]): { skill: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const app of apps) {
    const skills = (app as any).studentId?.skills ?? [];
    for (const s of skills) {
      const k = s.toLowerCase();
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([skill, count]) => ({ skill, count }));
}

export class IntelligenceService {
  async getShortlistRecommendations(jobId: string, recruiterId: string, limit = 10): Promise<ShortlistRecommendation[]> {
    const job = await jobRepository.findById(jobId);
    if (!job || job.recruiterId.toString() !== recruiterId) {
      throw new AppError('Job not found', 404);
    }
    const apps = await applicationRepository.findAll({ jobId }, true);
    const ranked = [...apps].sort((a, b) => b.totalScore - a.totalScore || b.atsScore - a.atsScore);

    return ranked.slice(0, limit).map((app) => {
      const student = (app as any).studentId || {};
      const insights = app.jobMatchInsights;
      const matchConfidence =
        insights?.compatibilityPercent ??
        Math.min(100, Math.round((app.atsScore / 10) * 70 + (app.totalScore / 20) * 30));
      const matched = insights?.matchedSkills ?? [];
      const missing = insights?.missingSkills ?? [];
      return {
        applicationId: app._id.toString(),
        candidateId: student._id?.toString() ?? '',
        name: student.name ?? 'Unknown',
        email: student.email ?? '',
        atsScore: app.atsScore,
        totalScore: app.totalScore,
        matchConfidence,
        strengthSummary:
          insights?.aiSummary ||
          insights?.candidateStrengths?.slice(0, 2).join('; ') ||
          `Strong ATS (${app.atsScore}/10) and total score ${app.totalScore}.`,
        riskGapSummary:
          missing.length > 0
            ? `Gaps: ${missing.slice(0, 5).join(', ')}`
            : 'No major skill gaps detected vs job requirements.',
        matchedSkills: matched,
        missingSkills: missing,
      };
    });
  }

  async compareCandidates(
    applicationIds: string[],
    recruiterId: string
  ): Promise<CompareCandidateResult[]> {
    const results: CompareCandidateResult[] = [];
    for (const id of applicationIds.slice(0, 5)) {
      const app = await applicationRepository.findById(id);
      if (!app) continue;
      const job = await jobRepository.findById(app.jobId.toString());
      if (!job || job.recruiterId.toString() !== recruiterId) continue;
      const student = await userRepository.findById(app.studentId.toString());
      const ra = student?.resumeAnalysis;
      const insights = app.jobMatchInsights;
      let hiringRecommendation = insights?.recruiterInsights || '';
      if (!hiringRecommendation && process.env.GEMINI_API_KEY && student) {
        const raw = await generateJsonText(
          `Compare candidate for ${job.title}. Return JSON: {"recommendation":"2-3 sentences"}. ATS:${app.atsScore}, skills:${(student.skills ?? []).join(',')}`
        );
        try {
          const j = raw ? JSON.parse(raw.replace(/```json?\s*|\s*```/g, '')) : null;
          hiringRecommendation = j?.recommendation ?? '';
        } catch {
          /* ignore */
        }
      }
      if (!hiringRecommendation) {
        hiringRecommendation =
          app.atsScore >= 7
            ? 'Solid match on ATS; consider advancing if round scores align.'
            : 'Moderate fit; review skill gaps before shortlisting.';
      }
      results.push({
        applicationId: id,
        name: student?.name ?? 'Unknown',
        email: student?.email ?? '',
        cgpa: student?.cgpa ?? 0,
        atsScore: app.atsScore,
        totalScore: app.totalScore,
        skills: student?.skills ?? [],
        strengths: insights?.candidateStrengths ?? ra?.strengths ?? [],
        weaknesses: ra?.weaknesses ?? insights?.missingSkills ?? [],
        roundScores: app.roundScores ?? [],
        hiringRecommendation,
      });
    }
    return results;
  }

  detectBottlenecks(
    apps: { stage: string }[],
    job: { skillsRequired?: string[]; minCGPA?: number; rounds?: { title: string }[] }
  ): BottleneckInsight[] {
    const insights: BottleneckInsight[] = [];
    const total = apps.length;
    if (total === 0) return insights;

    const rejected = apps.filter((a) => a.stage === 'Rejected').length;
    const rejectionRate = (rejected / total) * 100;
    if (rejectionRate > 60) {
      insights.push({
        type: 'high_rejection_rate',
        severity: rejectionRate > 80 ? 'high' : 'medium',
        message: `${rejectionRate.toFixed(0)}% of applicants are in Rejected stage.`,
        recommendation:
          'Review whether early-round cutoffs are too aggressive or job requirements are misaligned with the applicant pool.',
      });
    }

    const avgAts =
      apps.reduce((s, a: any) => s + (a.atsScore ?? 0), 0) / Math.max(1, total);
    if (avgAts < 4.5) {
      insights.push({
        type: 'low_pool_quality',
        severity: 'high',
        message: `Average ATS score is ${avgAts.toFixed(1)}/10 — applicant pool may be weak.`,
        recommendation: 'Broaden sourcing or relax min CGPA / skill thresholds if hiring goals are not met.',
      });
    }

    if ((job.skillsRequired?.length ?? 0) > 8 && avgAts < 6) {
      insights.push({
        type: 'strict_requirements',
        severity: 'medium',
        message: 'Many required skills with moderate average ATS — requirements may be unrealistic.',
        recommendation: 'Prioritize 3–5 must-have skills and treat others as nice-to-have.',
      });
    }

    const stages = [...new Set(apps.map((a) => a.stage))];
    for (const stage of stages) {
      if (stage === 'Rejected' || stage === 'Applied' || stage === 'Selected') continue;
      const inStage = apps.filter((a) => a.stage === stage).length;
      const laterRejected = apps.filter((a) => a.stage === 'Rejected').length;
      if (inStage > 0 && laterRejected / total > 0.5 && job.rounds?.some((r) => r.title === stage)) {
        insights.push({
          type: 'round_inefficiency',
          stage,
          severity: 'medium',
          message: `Many candidates rejected after "${stage}" — this round may be eliminating too aggressively.`,
          recommendation: `Consider adjusting evaluation criteria for ${stage} or providing clearer rubrics to interviewers.`,
        });
        break;
      }
    }

    return insights.slice(0, 5);
  }

  async getRecruitmentInsights(jobId: string, recruiterId: string): Promise<RecruitmentInsightsPanel> {
    const job = await jobRepository.findById(jobId);
    if (!job || job.recruiterId.toString() !== recruiterId) {
      throw new AppError('Job not found', 404);
    }
    const start = Date.now();
    const cached = await cacheService.getOrSet<RecruitmentInsightsPanel>(
      `job:insights:${jobId}`,
      120,
      async () => this.buildRecruitmentInsights(jobId, job)
    );
    logger.perf('job_insights', { jobId, durationMs: Date.now() - start, cached: true });
    return cached;
  }

  private async buildRecruitmentInsights(
    jobId: string,
    job: { skillsRequired?: string[]; minCGPA?: number; rounds?: { title: string }[] }
  ): Promise<RecruitmentInsightsPanel> {
    const apps = await applicationRepository.findAll({ jobId }, true, { lean: true });
    const totalApplicants = apps.length;
    const qualifiedCandidates = apps.filter((a) => a.stage !== 'Rejected' && a.stage !== 'Applied').length;
    const averageAtsScore =
      totalApplicants > 0
        ? parseFloat((apps.reduce((s, a) => s + a.atsScore, 0) / totalApplicants).toFixed(2))
        : 0;

    const topSkills = topSkillsFromApps(apps as any[]);
    const stageMap = new Map<string, number>();
    for (const a of apps) {
      stageMap.set(a.stage, (stageMap.get(a.stage) ?? 0) + 1);
    }
    const roundElimination = [...stageMap.entries()].map(([stage, count]) => ({
      stage,
      count,
      rejectionRate: totalApplicants > 0 ? Math.round((count / totalApplicants) * 100) : 0,
    }));

    const highScorers = apps.filter((a) => a.atsScore >= 7);
    const strongestCluster = {
      label: highScorers.length > 0 ? 'High ATS (≥7)' : 'All applicants',
      count: highScorers.length || totalApplicants,
      avgScore:
        highScorers.length > 0
          ? parseFloat((highScorers.reduce((s, a) => s + a.atsScore, 0) / highScorers.length).toFixed(2))
          : averageAtsScore,
    };

    const bottlenecks = this.detectBottlenecks(apps, job);

    return {
      totalApplicants,
      qualifiedCandidates,
      averageAtsScore,
      topSkills,
      roundElimination,
      strongestCluster,
      bottlenecks,
    };
  }

  async getStudentSkillGap(studentId: string): Promise<StudentSkillGapReport> {
    const student = await userRepository.findById(studentId);
    if (!student) throw new AppError('User not found', 404);

    const apps = await applicationRepository.findAll({ studentId }, true);
    const rejected = apps.filter((a) => a.stage === 'Rejected');
    const companyGaps: StudentSkillGapReport['companyGaps'] = [];
    const missingSet = new Set<string>();

    for (const app of apps) {
      const job = (app as any).jobId;
      const missing = app.jobMatchInsights?.missingSkills ?? [];
      missing.forEach((s) => missingSet.add(s));
      if (missing.length > 0 && job) {
        companyGaps.push({
          company: job.company ?? '',
          jobTitle: job.title ?? '',
          missingSkills: missing,
        });
      }
    }

    const ra = student.resumeAnalysis;
    const overallMissing = [
      ...new Set([...(ra?.missingSkills ?? []), ...missingSet]),
    ].slice(0, 15);

    const rejectedSummary =
      rejected.length > 0
        ? `You were rejected on ${rejected.length} application(s). Common gaps appear in required job skills vs your profile.`
        : apps.length === 0
          ? 'Apply to jobs to receive personalized gap analysis.'
          : 'No rejections yet — keep building skills listed in your target roles.';

    return {
      overallMissingSkills: overallMissing,
      rejectedSummary,
      companyGaps: companyGaps.slice(0, 10),
      recommendedFocus: ra?.recommendedLearningFocus ?? ra?.improvementSuggestions?.slice(0, 5) ?? [],
      suggestedTechnologies: overallMissing.slice(0, 8),
    };
  }

  getProfileStrength(studentId: string) {
    return userRepository.findById(studentId).then((user) => {
      if (!user) throw new AppError('User not found', 404);
      return computeProfileStrength(user);
    });
  }
}

export default new IntelligenceService();
