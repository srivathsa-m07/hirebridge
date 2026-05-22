export interface CollaborationCommentDoc {
  authorId: string;
  authorName: string;
  authorRole: string;
  content: string;
  createdAt: Date;
}

export interface CandidateSearchFilters {
  jobId: string;
  skills?: string;
  minAts?: number;
  maxAts?: number;
  stage?: string;
  college?: string;
  minExperience?: number;
  certification?: string;
  project?: string;
  profileStrength?: string;
  sortBy?: 'atsScore' | 'totalScore' | 'name' | 'createdAt';
  sortDir?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}
