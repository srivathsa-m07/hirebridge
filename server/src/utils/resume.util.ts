import { SKILL_DB } from '../constants/skills';

export function extractCgpa(text: string): number {
  const labeled = text.match(/(CGPA|GPA)[^\d]{0,10}(\d+(\.\d+)?)/i);
  if (labeled?.[2]) {
    const v = parseFloat(labeled[2]);
    if (v >= 6 && v <= 10) return v;
  }
  const fraction = text.match(/(\d+(\.\d+)?)\s*\/\s*10/i);
  if (fraction?.[1]) {
    const v = parseFloat(fraction[1]);
    if (v >= 6 && v <= 10) return v;
  }
  const bare = text.match(/\b([6-9]\.\d{1,2})\b/);
  if (bare?.[1]) {
    const v = parseFloat(bare[1]);
    if (v >= 6 && v <= 10) return v;
  }
  return 0;
}

export function extractSkills(text: string): string[] {
  const lower = text.toLowerCase();
  const found = new Set<string>();
  for (const skill of SKILL_DB) {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(`(^|[\\s,/|\\(\\)])${escaped}($|[\\s,/|\\)\\.:])`, 'i');
    if (pattern.test(lower) || lower.includes(skill)) found.add(skill);
  }
  return Array.from(found);
}

export function calculateProfileScore(cgpa: number, skillsCount: number): number {
  return parseFloat(
    ((cgpa / 10) * 0.4 + Math.min(skillsCount / 20, 1) * 0.6).toFixed(3)
  ) * 10;
}
