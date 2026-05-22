import { API } from '@/api/axios';

export const intelligenceService = {
  getShortlist: (jobId: string) => API.get(`/recruiter/jobs/${jobId}/recommendations`),
  getJobInsights: (jobId: string) => API.get(`/recruiter/jobs/${jobId}/insights`),
  compareCandidates: (applicationIds: string[]) =>
    API.post('/recruiter/compare', { applicationIds }),
  getSkillGap: () => API.get('/student/skill-gap'),
  getProfileStrength: () => API.get('/student/profile-strength'),
};
