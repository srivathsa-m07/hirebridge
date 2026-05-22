import type { IUser } from '../models/user.model';
import { logger } from '../utils/logger';

export interface IntegrityResult {
  riskScore: number;
  warnings: string[];
  flags: string[];
}

/** Heuristic + optional AI resume consistency checks — warnings only, never auto-reject. */
export class ResumeIntegrityService {
  analyze(user: Partial<IUser>, resumeText: string): IntegrityResult {
    const warnings: string[] = [];
    const flags: string[] = [];
    let risk = 0;

    const skills = (user.skills || []).map((s) => s.toLowerCase());
    const text = (resumeText || user.resumeText || '').toLowerCase();
    const projects = user.projects || [];

    if (skills.length > 25) {
      warnings.push('Unusually high number of listed skills — possible skill inflation.');
      flags.push('skill_inflation');
      risk += 15;
    }

    const rareCombos = [
      ['blockchain', 'embedded'],
      ['kubernetes', 'wordpress'],
      ['quantum', 'excel'],
    ];
    for (const [a, b] of rareCombos) {
      if (skills.includes(a) && skills.includes(b)) {
        warnings.push(`Uncommon technology pairing detected: ${a} + ${b}.`);
        flags.push('unrealistic_stack');
        risk += 10;
      }
    }

    const projectTexts = projects.map((p) => `${p.name} ${p.description}`.toLowerCase());
    for (let i = 0; i < projectTexts.length; i++) {
      for (let j = i + 1; j < projectTexts.length; j++) {
        if (projectTexts[i].length > 40 && projectTexts[i] === projectTexts[j]) {
          warnings.push('Duplicate project descriptions detected.');
          flags.push('duplicate_projects');
          risk += 20;
          break;
        }
      }
    }

    const expClaim = (user.experience || '').toLowerCase();
    const yearsMatch = expClaim.match(/(\d+)\+?\s*years?/);
    if (yearsMatch) {
      const years = parseInt(yearsMatch[1], 10);
      if (years >= 5 && skills.length < 3) {
        warnings.push('Experience claims may not align with listed skills.');
        flags.push('experience_mismatch');
        risk += 12;
      }
    }

    if (text.length > 200) {
      const genericPhrases = [
        'responsible for various tasks',
        'worked on multiple projects',
        'team player with excellent communication',
      ];
      let genericHits = 0;
      for (const phrase of genericPhrases) {
        if (text.includes(phrase)) genericHits++;
      }
      if (genericHits >= 2) {
        warnings.push('Resume contains generic phrasing patterns often seen in copied templates.');
        flags.push('generic_template');
        risk += 8;
      }
    }

    if ((user.cgpa ?? 0) > 9.5 && skills.length > 20) {
      warnings.push('Very high CGPA combined with extensive skill list — verify credentials.');
      risk += 5;
    }

    risk = Math.min(100, risk);

    return { riskScore: risk, warnings, flags };
  }

  async analyzeAndPersist(user: IUser): Promise<IntegrityResult | null> {
    try {
      const result = this.analyze(user, user.resumeText || '');
      user.resumeIntegrity = { ...result, checkedAt: new Date() };
      await user.save();
      return result;
    } catch (e) {
      logger.warn('resume_integrity_skipped', {
        userId: user._id?.toString(),
        err: e instanceof Error ? e.message : String(e),
      });
      return null;
    }
  }
}

export default new ResumeIntegrityService();
