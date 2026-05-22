import { API } from '@/api/axios';

export const enterpriseService = {
  getAuditLogs: (params?: { entityType?: string; entityId?: string; page?: number; limit?: number }) =>
    API.get('/enterprise/audit', { params }),

  searchCandidates: (params: Record<string, string | number | undefined>) =>
    API.get('/enterprise/candidates/search', { params }),

  listSavedSearches: () => API.get('/enterprise/searches'),
  saveSearch: (body: { name: string; jobId?: string; filters: Record<string, unknown> }) =>
    API.post('/enterprise/searches', body),
  deleteSavedSearch: (id: string) => API.delete(`/enterprise/searches/${id}`),

  scheduleInterview: (body: {
    applicationId: string;
    interviewerName: string;
    slotStart: string;
    slotEnd: string;
    meetingLink?: string;
  }) => API.post('/enterprise/interviews', body),

  listRecruiterInterviews: (jobId?: string) =>
    API.get('/enterprise/interviews', { params: jobId ? { jobId } : {} }),

  listStudentInterviews: () => API.get('/enterprise/interviews/student'),

  updateInterviewStatus: (id: string, status: string) =>
    API.patch(`/enterprise/interviews/${id}`, { status }),

  addCollaborationComment: (applicationId: string, content: string) =>
    API.post('/enterprise/collaboration/comments', { applicationId, content }),

  getCollaborationComments: (applicationId: string) =>
    API.get(`/enterprise/collaboration/${applicationId}`),

  getPipelineReport: (jobId: string) => API.get(`/enterprise/reports/pipeline/${jobId}`),

  exportPipelineCsv: (jobId: string) =>
    API.get(`/enterprise/reports/pipeline/${jobId}/export.csv`, { responseType: 'blob' }),

  checkResumeIntegrity: (userId: string) => API.get(`/enterprise/integrity/${userId}`),
};
