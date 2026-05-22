/** Stored on User.resumeAnalysis */
export interface ResumeAnalysisDoc {
  professionalSummary: string;
  strengths: string[];
  weaknesses: string[];
  missingSkills: string[];
  improvementSuggestions: string[];
  recommendedLearningFocus: string[];
  generatedAt?: Date;
}

/** Stored on Application.jobMatchInsights — additive to ATS score */
export interface JobMatchInsightsDoc {
  compatibilityPercent: number;
  matchedSkills: string[];
  missingSkills: string[];
  recruiterInsights: string;
  candidateStrengths: string[];
  aiSummary: string;
  generatedAt?: Date;
}
