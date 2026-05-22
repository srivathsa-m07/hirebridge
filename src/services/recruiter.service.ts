import { API } from '@/api/axios';

export const recruiterService = {
  fetchStats: () => API.get('/recruiter/stats'),
  fetchJobs: () => API.get('/recruiter/jobs'),
};
