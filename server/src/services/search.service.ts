import mongoose from 'mongoose';
import Application from '../models/application.model';
import SavedSearch from '../models/savedSearch.model';
import { calcProfileStrengthLabel } from '../utils/profileStrength.util';
import type { CandidateSearchFilters } from '../types/phase4';

export class SearchService {
  async searchCandidates(recruiterId: string, filters: CandidateSearchFilters) {
    const { jobId, page = 1, limit = 30, sortBy = 'totalScore', sortDir = 'desc' } = filters;
    const safeLimit = Math.min(Math.max(limit, 1), 100);
    const skip = (Math.max(page, 1) - 1) * safeLimit;

    const match: Record<string, unknown> = {
      jobId: mongoose.Types.ObjectId.isValid(jobId) ? new mongoose.Types.ObjectId(jobId) : jobId,
    };

    if (filters.stage) match.stage = filters.stage;
    if (filters.minAts != null || filters.maxAts != null) {
      match.atsScore = {};
      if (filters.minAts != null) (match.atsScore as any).$gte = filters.minAts;
      if (filters.maxAts != null) (match.atsScore as any).$lte = filters.maxAts;
    }

    const sort: Record<string, 1 | -1> = { [sortBy]: sortDir === 'asc' ? 1 : -1 };

    const pipeline: any[] = [
      { $match: match },
      {
        $lookup: {
          from: 'users',
          localField: 'studentId',
          foreignField: '_id',
          as: 'student',
        },
      },
      { $unwind: '$student' },
    ];

    if (filters.skills) {
      const skillList = filters.skills.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
      if (skillList.length) {
        pipeline.push({
          $match: {
            'student.skills': {
              $elemMatch: { $regex: skillList[0], $options: 'i' },
            },
          },
        });
      }
    }

    if (filters.college) {
      pipeline.push({
        $match: { 'student.education': { $regex: filters.college, $options: 'i' } },
      });
    }

    if (filters.certification) {
      pipeline.push({
        $match: { 'student.certifications': { $elemMatch: { $regex: filters.certification, $options: 'i' } } },
      });
    }

    if (filters.project) {
      pipeline.push({
        $match: {
          'student.projects': {
            $elemMatch: {
              $or: [
                { name: { $regex: filters.project, $options: 'i' } },
                { description: { $regex: filters.project, $options: 'i' } },
              ],
            },
          },
        },
      });
    }

    const countPipeline = [...pipeline, { $count: 'total' }];
    pipeline.push({ $sort: sort }, { $skip: skip }, { $limit: safeLimit });

    const [rows, countResult] = await Promise.all([
      Application.aggregate(pipeline),
      Application.aggregate(countPipeline),
    ]);

    const total = countResult[0]?.total ?? 0;

    const items = rows.map((row: any) => {
      const s = row.student;
      const strength = calcProfileStrengthLabel(s);
      return {
        applicationId: row._id.toString(),
        studentId: s._id.toString(),
        name: s.name,
        email: s.email,
        atsScore: row.atsScore,
        totalScore: row.totalScore,
        stage: row.stage,
        skills: s.skills || [],
        education: s.education || '',
        experience: s.experience || '',
        profileStrength: strength,
        resumeIntegrity: s.resumeIntegrity,
        jobMatchInsights: row.jobMatchInsights,
        roundsCleared: (row.roundScores || []).length,
      };
    });

    let filtered = items;
    if (filters.profileStrength) {
      filtered = filtered.filter((i: any) => i.profileStrength === filters.profileStrength);
    }
    if (filters.minExperience != null) {
      filtered = filtered.filter((i: any) => {
        const m = (i.experience || '').match(/(\d+)/);
        return m ? parseInt(m[1], 10) >= filters.minExperience! : false;
      });
    }

    return { items: filtered, total, page, pages: Math.ceil(total / safeLimit) || 1 };
  }

  async saveSearch(recruiterId: string, name: string, filters: Record<string, unknown>, jobId?: string) {
    return SavedSearch.create({ recruiterId, name: name.slice(0, 80), filters, jobId: jobId || '' });
  }

  async listSavedSearches(recruiterId: string) {
    const items = await SavedSearch.find({ recruiterId }).sort({ createdAt: -1 }).limit(20);
    return items.map((s) => ({
      id: s._id.toString(),
      name: s.name,
      jobId: s.jobId,
      filters: s.filters,
      createdAt: s.createdAt,
    }));
  }

  async deleteSavedSearch(recruiterId: string, searchId: string) {
    await SavedSearch.deleteOne({ _id: searchId, recruiterId });
  }
}

export default new SearchService();
