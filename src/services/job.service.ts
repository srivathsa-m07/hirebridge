import { API } from '@/api/axios';

export interface JobCreatePayload {
  title: string;
  description: string;
  location?: string;
  salary?: string;
  type?: string;
  skillsRequired: string[];
  minCGPA: number;
  positions: number;
  deadline?: string;
  rounds: Array<{ title: string; description: string; maxScore: number }>;
}

export const jobService = {
  fetchJobs: () => API.get('/jobs'),
  createJob: (payload: JobCreatePayload) => API.post('/jobs', payload),
};
