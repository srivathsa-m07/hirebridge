export interface RecruiterNoteDoc {
  authorId: string;
  authorName: string;
  content: string;
  concern: boolean;
  createdAt: Date;
}

export interface DecisionHistoryDoc {
  action: string;
  stage: string;
  note: string;
  recruiterId: string;
  recruiterName: string;
  createdAt: Date;
}

export interface ShortlistRecommendation {
  applicationId: string;
  candidateId: string;
  name: string;
  email: string;
  atsScore: number;
  totalScore: number;
  matchConfidence: number;
  strengthSummary: string;
  riskGapSummary: string;
  matchedSkills: string[];
  missingSkills: string[];
}

export interface CompareCandidateResult {
  applicationId: string;
  name: string;
  email: string;
  cgpa: number;
  atsScore: number;
  totalScore: number;
  skills: string[];
  strengths: string[];
  weaknesses: string[];
  roundScores: { round: string; score: number }[];
  hiringRecommendation: string;
}

export interface BottleneckInsight {
  type: 'high_rejection_rate' | 'low_pool_quality' | 'strict_requirements' | 'round_inefficiency';
  stage?: string;
  severity: 'low' | 'medium' | 'high';
  message: string;
  recommendation: string;
}

export interface RecruitmentInsightsPanel {
  totalApplicants: number;
  qualifiedCandidates: number;
  averageAtsScore: number;
  topSkills: { skill: string; count: number }[];
  roundElimination: { stage: string; count: number; rejectionRate: number }[];
  strongestCluster: { label: string; count: number; avgScore: number };
  bottlenecks: BottleneckInsight[];
}

export interface StudentSkillGapReport {
  overallMissingSkills: string[];
  rejectedSummary: string;
  companyGaps: { company: string; jobTitle: string; missingSkills: string[] }[];
  recommendedFocus: string[];
  suggestedTechnologies: string[];
}

export interface ProfileStrengthReport {
  profileStrengthScore: number;
  breakdown: {
    projects: number;
    skills: number;
    resume: number;
    certifications: number;
    consistency: number;
  };
  recommendations: string[];
}
