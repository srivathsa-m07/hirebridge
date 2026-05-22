import { generateJsonText } from './gemini.client';
import type { IJob } from '../models/job.model';
import type { JobMatchInsightsDoc, ResumeAnalysisDoc } from '../types/ai-insights';
import { logger } from '../utils/logger';

function safeParseJson<T>(raw: string | null): T | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fence ? fence[1].trim() : trimmed;
  try {
    return JSON.parse(candidate) as T;
  } catch {
    logger.warn('ai_json_parse_failed', { preview: candidate.slice(0, 120) });
    return null;
  }
}

function asStringArray(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v.filter((x) => typeof x === 'string').map((s) => s.trim()).filter(Boolean).slice(0, 30);
}

function clampPct(n: unknown): number {
  const x = typeof n === 'number' ? n : parseFloat(String(n));
  if (Number.isNaN(x)) return 0;
  return Math.max(0, Math.min(100, Math.round(x)));
}

export class AiInsightsService {
  async buildResumeAnalysis(resumeSnippet: string, skills: string[], cgpa: number): Promise<ResumeAnalysisDoc | null> {
    const prompt = `You are an expert technical recruiter. Analyze this resume excerpt and structured hints.
Return ONLY valid JSON with keys:
{
  "professionalSummary": string (2-4 sentences),
  "strengths": string[] (max 6 short bullets),
  "weaknesses": string[] (max 5 constructive),
  "missingSkills": string[] (skills that appear weak or absent vs typical SWE resumes, max 8),
  "improvementSuggestions": string[] (max 6 actionable),
  "recommendedLearningFocus": string[] (max 5 topics to study)
}
Resume excerpt (truncated):
${resumeSnippet.slice(0, 12000)}

Parsed CGPA (0-10 scale): ${cgpa}
Known skills from keyword scan: ${skills.slice(0, 40).join(', ') || 'none'}
`;
    const raw = await generateJsonText(prompt);
    const j = safeParseJson<Record<string, unknown>>(raw);
    if (!j) return null;
    return {
      professionalSummary: typeof j.professionalSummary === 'string' ? j.professionalSummary.slice(0, 2000) : '',
      strengths: asStringArray(j.strengths).slice(0, 8),
      weaknesses: asStringArray(j.weaknesses).slice(0, 8),
      missingSkills: asStringArray(j.missingSkills).slice(0, 12),
      improvementSuggestions: asStringArray(j.improvementSuggestions).slice(0, 10),
      recommendedLearningFocus: asStringArray(j.recommendedLearningFocus).slice(0, 10),
      generatedAt: new Date(),
    };
  }

  async buildJobMatchInsights(
    job: IJob,
    resumeSnippet: string,
    studentSkills: string[],
    cgpa: number,
    existingAtsScore: number
  ): Promise<JobMatchInsightsDoc | null> {
    const req = (job.skillsRequired ?? []).join(', ');
    const prompt = `You match candidates to job postings. The deterministic ATS score is already computed — do NOT replace it; propose complementary insights only.
Return ONLY valid JSON:
{
  "compatibilityPercent": number (0-100, holistic fit beyond keyword overlap),
  "matchedSkills": string[] (skills candidate has that match this job, max 15),
  "missingSkills": string[] (important job skills candidate likely lacks, max 12),
  "recruiterInsights": string (3-5 sentences for hiring manager),
  "candidateStrengths": string[] (max 6),
  "aiSummary": string (2-3 sentences)
}
Job title: ${job.title}
Company: ${job.company}
Required skills: ${req || 'none specified'}
Job description excerpt: ${(job.description || '').slice(0, 4000)}
Min CGPA: ${job.minCGPA}
Existing ATS score (0-10, do not change): ${existingAtsScore}
Candidate CGPA: ${cgpa}
Candidate skills: ${studentSkills.slice(0, 40).join(', ') || 'none'}
Resume excerpt: ${resumeSnippet.slice(0, 8000)}
`;
    const raw = await generateJsonText(prompt);
    const j = safeParseJson<Record<string, unknown>>(raw);
    if (!j) return null;
    return {
      compatibilityPercent: clampPct(j.compatibilityPercent),
      matchedSkills: asStringArray(j.matchedSkills).slice(0, 20),
      missingSkills: asStringArray(j.missingSkills).slice(0, 15),
      recruiterInsights: typeof j.recruiterInsights === 'string' ? j.recruiterInsights.slice(0, 3000) : '',
      candidateStrengths: asStringArray(j.candidateStrengths).slice(0, 10),
      aiSummary: typeof j.aiSummary === 'string' ? j.aiSummary.slice(0, 1200) : '',
      generatedAt: new Date(),
    };
  }
}

export default new AiInsightsService();
