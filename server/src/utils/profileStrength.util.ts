import type { IUser } from '../models/user.model';
import type { ProfileStrengthReport } from '../types/phase3';

/** Deterministic profile strength (0–100). Does not replace existing profileScore/ATS. */
export function computeProfileStrength(user: Partial<IUser>): ProfileStrengthReport {
  const projects = user.projects ?? [];
  const skills = user.skills ?? [];
  const certs = user.certifications ?? [];
  const resumeLen = (user.resumeText ?? '').length;
  const hasLinks = Boolean(user.github?.trim() || user.linkedin?.trim());
  const hasEducation = Boolean(user.education?.trim());
  const hasExperience = Boolean(user.experience?.trim());

  const projectsScore = Math.min(100, projects.length * 18 + (projects.some((p) => (p.tech?.length ?? 0) > 0) ? 15 : 0));
  const skillsScore = Math.min(100, skills.length * 5);
  const resumeScore = Math.min(100, (resumeLen > 500 ? 40 : resumeLen > 100 ? 25 : 10) + (hasEducation ? 15 : 0) + (hasExperience ? 15 : 0) + (hasLinks ? 10 : 0));
  const certScore = Math.min(100, certs.length * 25);
  const consistencyScore = Math.min(
    100,
    (user.cgpa && user.cgpa >= 6 ? 30 : 10) +
      (skills.length >= 3 && projects.length >= 1 ? 35 : 15) +
      (resumeLen > 200 ? 25 : 0)
  );

  const breakdown = {
    projects: Math.round(projectsScore),
    skills: Math.round(skillsScore),
    resume: Math.round(resumeScore),
    certifications: Math.round(certScore),
    consistency: Math.round(consistencyScore),
  };

  const profileStrengthScore = Math.round(
    breakdown.projects * 0.25 +
      breakdown.skills * 0.25 +
      breakdown.resume * 0.2 +
      breakdown.certifications * 0.1 +
      breakdown.consistency * 0.2
  );

  const recommendations: string[] = [];
  if (projects.length < 2) recommendations.push('Add at least 2 projects with tech stack details.');
  if (skills.length < 8) recommendations.push('Expand your skills list to match target job descriptions.');
  if (resumeLen < 300) recommendations.push('Upload a detailed PDF resume for better ATS parsing.');
  if (certs.length === 0) recommendations.push('List relevant certifications (cloud, language, or domain).');
  if (!hasLinks) recommendations.push('Add GitHub or LinkedIn links to strengthen credibility.');
  if ((user.cgpa ?? 0) < 7 && hasEducation) recommendations.push('Highlight academic achievements if CGPA is a strength elsewhere.');

  return {
    profileStrengthScore: Math.min(100, profileStrengthScore),
    breakdown,
    recommendations: recommendations.slice(0, 6),
  };
}

export function calcProfileStrengthLabel(user: Partial<IUser>): string {
  const score = computeProfileStrength(user).profileStrengthScore;
  if (score >= 80) return 'strong';
  if (score >= 55) return 'moderate';
  return 'weak';
}
