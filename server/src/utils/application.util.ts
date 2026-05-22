import { IJob } from '../models/job.model';

export function calcAtsScore(student: { skills?: string[]; cgpa?: number }, job: IJob): number {
  const required = (job.skillsRequired ?? []).map((s) => s.toLowerCase());
  const owned = (student.skills || []).map((s) => s.toLowerCase());
  const skillScore =
    required.length === 0 ? 1 : owned.filter((s) => required.includes(s)).length / required.length;
  const cgpaScore = Math.min((student.cgpa || 0) / 10, 1);
  return parseFloat(((skillScore * 0.7 + cgpaScore * 0.3) * 10).toFixed(2));
}

export function stageToStatus(stage: string): 'inbound' | 'validated' | 'ranked' {
  if (stage === 'Applied') return 'inbound';
  if (stage === 'Rejected' || stage === 'Selected') return 'ranked';
  return 'validated';
}

export function stageToFrontendStatus(stage: string): 'applied' | 'reviewing' | 'shortlisted' | 'rejected' {
  if (stage === 'Applied') return 'applied';
  if (stage === 'Rejected') return 'rejected';
  if (stage === 'Selected') return 'shortlisted';
  return 'reviewing';
}

function mapProjects(student: Record<string, unknown>): { name: string; description: string; tech: string[] }[] {
  const raw = student.projects;
  if (!Array.isArray(raw)) return [];
  return raw
    .map((p: unknown) => {
      const o = p as Record<string, unknown>;
      return {
        name: typeof o.name === 'string' ? o.name : '',
        description: typeof o.description === 'string' ? o.description : '',
        tech: Array.isArray(o.tech) ? o.tech.filter((t): t is string => typeof t === 'string') : [],
      };
    })
    .filter((p) => p.name.length > 0);
}

export function normalizeToPipelineCandidate(app: any) {
  const student = app.studentId || {};
  const job = app.jobId || {};
  const projects = mapProjects(student);
  const exp = typeof student.experience === 'string' ? student.experience : '';
  const edu = typeof student.education === 'string' ? student.education : '';
  const ra = student.resumeAnalysis && typeof student.resumeAnalysis === 'object' ? student.resumeAnalysis : null;

  return {
    id: app._id.toString(),
    name: student.name || 'Unknown',
    email: student.email || '',
    cgpa: student.cgpa || 0,
    skills: student.skills || [],
    projects: projects.length ? projects : [],
    experience: exp.slice(0, 1500),
    education: edu.slice(0, 800),
    status: stageToStatus(app.stage),
    score: app.totalScore,
    totalScore: app.totalScore,
    atsScore: app.atsScore,
    roundScores: app.roundScores || [],
    stage: app.stage,
    feedback: app.feedback || '',
    jobTitle: job.title || '',
    jobId: job._id?.toString() || '',
    jobMatchInsights: app.jobMatchInsights || null,
    resumeAnalysis: ra,
    recruiterNotes: app.recruiterNotes || [],
    decisionHistory: app.decisionHistory || [],
    collaborationComments: app.collaborationComments || [],
    resumeIntegrity: student.resumeIntegrity || null,
  };
}

export function normalizeToStudentApplication(app: any) {
  const job = app.jobId || {};
  const student = app.studentId || {};
  const ra = student.resumeAnalysis && typeof student.resumeAnalysis === 'object' ? student.resumeAnalysis : null;

  return {
    id: app._id.toString(),
    jobId: job._id?.toString() || '',
    jobTitle: job.title || '',
    company: job.company || '',
    status: stageToFrontendStatus(app.stage),
    appliedDate: app.createdAt?.toISOString?.().split('T')[0] || '',
    atsScore: app.atsScore ?? 0,
    stage: app.stage,
    jobMatchInsights: app.jobMatchInsights || null,
    improvementInsights: ra,
  };
}
