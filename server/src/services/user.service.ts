// eslint-disable-next-line @typescript-eslint/no-require-imports
const pdf = require('pdf-parse');
import userRepository from '../repositories/user.repository';
import { extractCgpa, extractSkills, calculateProfileScore } from '../utils/resume.util';
import { parseResumeExtended } from '../utils/resumeExtended.util';
import { AppError } from '../utils/appError';
import aiInsightsService from './aiInsights.service';
import resumeIntegrityService from './resumeIntegrity.service';
import storageService from './storage.service';
import { logger } from '../utils/logger';

export class UserService {
  async uploadResume(userId: string, fileBuffer: Buffer, originalName = 'resume.pdf', mimeType = 'application/pdf') {
    try {
      await storageService.saveResume(userId, fileBuffer, originalName, mimeType);
      await storageService.cleanupUserResumes(userId, 3);

      const parsed = await pdf(fileBuffer);
      const extractedText = (parsed.text || '').trim();

      if (extractedText.length < 50) {
        throw new AppError('Resume parsing failed — empty text', 400);
      }

      const extended = parseResumeExtended(extractedText);
      const cgpa = extended.cgpa;
      const skills = extended.skills.length ? extended.skills : extractSkills(extractedText);
      const profileScore = calculateProfileScore(cgpa, skills.length);

      const updated = await userRepository.update(userId, {
        cgpa,
        skills,
        resumeText: extractedText,
        profileScore,
        education: extended.education,
        certifications: extended.certifications,
        projects: extended.projects,
        github: extended.github,
        linkedin: extended.linkedin,
        experience: extended.experience,
        achievements: extended.achievements,
      });

      if (!updated) {
        throw new AppError('User not found', 404);
      }

      let resumeAnalysis = updated.resumeAnalysis;
      try {
        if (process.env.GEMINI_API_KEY) {
          const analysis = await aiInsightsService.buildResumeAnalysis(extractedText, skills, cgpa);
          if (analysis) {
            const withAnalysis = await userRepository.update(userId, { resumeAnalysis: analysis });
            if (withAnalysis) resumeAnalysis = withAnalysis.resumeAnalysis;
          }
        }
      } catch (e) {
        logger.warn('resume_ai_analysis_skipped', {
          userId,
          err: e instanceof Error ? e.message : String(e),
        });
      }

      let resumeIntegrity;
      try {
        const fresh = await userRepository.findById(userId);
        if (fresh) {
          const integrity = await resumeIntegrityService.analyzeAndPersist(fresh);
          if (integrity) resumeIntegrity = { ...integrity, checkedAt: new Date() };
        }
      } catch {
        /* non-blocking */
      }

      return {
        cgpa: updated.cgpa,
        skills: updated.skills,
        profileScore: updated.profileScore,
        education: updated.education,
        certifications: updated.certifications,
        projects: updated.projects,
        github: updated.github,
        linkedin: updated.linkedin,
        experience: updated.experience,
        achievements: updated.achievements,
        resumeAnalysis: resumeAnalysis ?? undefined,
        resumeIntegrity,
        message: 'Resume processed successfully',
      };
    } catch (error: unknown) {
      if (error instanceof AppError) {
        throw error;
      }
      if (error instanceof Error && error.message.includes('Resume parsing failed')) {
        throw error;
      }
      throw new AppError('Resume parsing failed — invalid PDF', 400);
    }
  }

  async getUserById(id: string) {
    const user = await userRepository.findById(id);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    return user;
  }
}

export default new UserService();
