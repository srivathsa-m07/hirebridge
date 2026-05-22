import { extractCgpa, extractSkills } from './resume.util';

export interface ParsedResumeExtended {
  cgpa: number;
  skills: string[];
  education: string;
  certifications: string[];
  projects: { name: string; description: string; tech: string[] }[];
  github: string;
  linkedin: string;
  experience: string;
  achievements: string[];
}

const normalizeWs = (s: string) => s.replace(/\s+/g, ' ').trim();

/** Find block of text after a heading until next major heading or end */
function sectionAfter(text: string, headings: RegExp): string | null {
  const m = text.match(headings);
  if (!m || m.index === undefined) return null;
  const start = m.index + m[0].length;
  const rest = text.slice(start);
  const next = rest.search(/\n\s*(EDUCATION|EXPERIENCE|PROJECTS?|CERTIFICATION|SKILLS?|ACHIEVEMENT|SUMMARY|PROFILE|WORK|EMPLOYMENT)\b/i);
  const block = next >= 0 ? rest.slice(0, next) : rest;
  const t = normalizeWs(block);
  return t.length > 0 ? t : null;
}

function extractUrls(text: string): { github: string; linkedin: string } {
  let github = '';
  let linkedin = '';
  const gh = text.match(/https?:\/\/(www\.)?github\.com\/[A-Za-z0-9_.-]+\/?/i);
  if (gh) github = gh[0];
  const li = text.match(/https?:\/\/(www\.)?linkedin\.com\/(in|pub)\/[A-Za-z0-9_%\-./]+/i);
  if (li) linkedin = li[0];
  return { github, linkedin };
}

function extractCertifications(text: string): string[] {
  const block = sectionAfter(text, /\n\s*CERTIFICATIONS?\b/i);
  if (!block) return [];
  const lines = block
    .split(/\n+/)
    .map((l) => normalizeWs(l.replace(/^[-•*]\s*/, '')))
    .filter((l) => l.length > 3 && l.length < 200);
  return lines.slice(0, 12);
}

function extractProjects(text: string): { name: string; description: string; tech: string[] }[] {
  const block = sectionAfter(text, /\n\s*PROJECTS?\b/i);
  if (!block) return [];
  const chunks = block.split(/\n(?=[A-Z0-9])/);
  const out: { name: string; description: string; tech: string[] }[] = [];
  for (const chunk of chunks) {
    const lines = chunk.split('\n').map(normalizeWs).filter(Boolean);
    if (!lines.length) continue;
    const name = lines[0].slice(0, 120);
    const desc = lines.slice(1).join(' ').slice(0, 400);
    const tech: string[] = [];
    const techMatch = chunk.match(/\b(React|Node\.?js|Python|Java|TypeScript|MongoDB|SQL|AWS|Docker|Kubernetes|TensorFlow|PyTorch|Flask|Django|Spring|Angular|Vue|Go|Rust|C\+\+|\.NET)\b/gi);
    if (techMatch) tech.push(...Array.from(new Set(techMatch.map((t) => t))));
    if (name.length > 2) out.push({ name, description: desc, tech });
    if (out.length >= 8) break;
  }
  return out;
}

function extractEducation(text: string): string {
  const edu = sectionAfter(text, /\n\s*EDUCATION\b/i);
  if (edu) return edu.slice(0, 800);
  const degree = text.match(/\b(B\.?Tech|M\.?Tech|B\.?E\.?|M\.?E\.?|B\.?Sc|M\.?Sc|MBA|Ph\.?D)\b[^.\n]{0,120}/i);
  return degree ? normalizeWs(degree[0]) : '';
}

function extractExperience(text: string): string {
  const exp = sectionAfter(text, /\n\s*(EXPERIENCE|WORK\s+EXPERIENCE|EMPLOYMENT)\b/i);
  if (exp) return exp.slice(0, 1200);
  return '';
}

function extractAchievements(text: string): string[] {
  const ach = sectionAfter(text, /\n\s*(ACHIEVEMENTS?|AWARDS?)\b/i);
  if (!ach) return [];
  return ach
    .split(/\n+/)
    .map((l) => normalizeWs(l.replace(/^[-•*]\s*/, '')))
    .filter((l) => l.length > 5 && l.length < 220)
    .slice(0, 10);
}

/**
 * Extended resume parse — always runs after core extractCgpa / extractSkills.
 * Safe on messy PDFs: returns empty strings/arrays rather than throwing.
 */
export function parseResumeExtended(rawText: string): ParsedResumeExtended {
  const text = rawText.replace(/\r\n/g, '\n');
  const cgpa = extractCgpa(text);
  const skills = extractSkills(text);
  const { github, linkedin } = extractUrls(text);
  return {
    cgpa,
    skills,
    education: extractEducation(text),
    certifications: extractCertifications(text),
    projects: extractProjects(text),
    github,
    linkedin,
    experience: extractExperience(text),
    achievements: extractAchievements(text),
  };
}
