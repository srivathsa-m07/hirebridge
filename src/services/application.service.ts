import { API } from '@/api/axios';

export interface ApplyToJobPayload {
  jobId: string;
}

export interface ScoreRoundPayload {
  applicationId: string;
  round: string;
  score: number;
}

export interface ProcessRoundPayload {
  jobId: string;
  currentStage: string;
  nextStage: string;
  isFinalRound: boolean;
  totalRounds: number;
  currentRoundIndex: number;
}

export interface FeedbackPayload {
  applicationId: string;
  feedback: string;
}

export const applicationService = {
  fetchApplications: () => API.get('/applications'),
  applyToJob: (payload: ApplyToJobPayload) => API.post('/applications/apply', payload),
  scoreRound: (payload: ScoreRoundPayload) => API.post('/applications/score', payload),
  processRound: (payload: ProcessRoundPayload) => API.post('/applications/process-round', payload),
  saveFeedback: (payload: FeedbackPayload) => API.post('/applications/feedback', payload),
  completePipeline: (jobId: string, finalStage: string) => API.post('/applications/complete-pipeline', { jobId, finalStage }),
  addNote: (applicationId: string, content: string, concern?: boolean) =>
    API.post('/applications/notes', { applicationId, content, concern }),
  addDecision: (applicationId: string, action: string, stage: string, note?: string) =>
    API.post('/applications/decision-history', { applicationId, action, stage, note }),
};
