import { create } from 'zustand';
import { API } from '@/api/axios';
import { getApiPayload } from '@/utils/apiPayload';

export interface ResumeAnalysis {
  professionalSummary?: string;
  strengths?: string[];
  weaknesses?: string[];
  missingSkills?: string[];
  improvementSuggestions?: string[];
  recommendedLearningFocus?: string[];
}

export interface JobMatchInsights {
  compatibilityPercent?: number;
  matchedSkills?: string[];
  missingSkills?: string[];
  recruiterInsights?: string;
  candidateStrengths?: string[];
  aiSummary?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  cgpa?: number;
  skills?: string[];
  profileScore?: number;
  avatar?: string;
  resumeAnalysis?: ResumeAnalysis | null;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  type: string;
  salary: string;
  description: string;
  requirements: string[];
  rounds: { title: string; description: string; maxScore: number }[];
  deadline: string;
  minCGPA: number;
  positions: number;
  posted: string;
  applicants: number;
  status: 'active' | 'closed';
  pipelineCompleted: boolean;
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  cgpa: number;
  skills: string[];
  projects: { name: string; description: string; tech: string[] }[];
  experience: string;
  education: string;
  status: 'inbound' | 'validated' | 'ranked';
  score?: number;
  totalScore: number;
  atsScore: number;
  roundScores: { round: string; score: number }[];
  stage: string;
  feedback: string;
  jobTitle: string;
  jobId: string;
  avatar?: string;
  jobMatchInsights?: JobMatchInsights | null;
  resumeAnalysis?: ResumeAnalysis | null;
  recruiterNotes?: { authorName: string; content: string; concern: boolean; createdAt?: string }[];
  decisionHistory?: { action: string; stage: string; note: string; recruiterName: string; createdAt?: string }[];
  resumeIntegrity?: { riskScore: number; warnings: string[]; flags: string[]; checkedAt?: string } | null;
  collaborationComments?: { authorName: string; authorRole: string; content: string; createdAt?: string }[];
}

export interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  status: 'applied' | 'reviewing' | 'shortlisted' | 'rejected';
  appliedDate: string;
  atsScore?: number;
  stage?: string;
  jobMatchInsights?: JobMatchInsights | null;
  improvementInsights?: ResumeAnalysis | null;
}

interface AppState {
  user: User | null;
  userLoading: boolean;
  candidates: Candidate[];
  selectedCandidates: string[];
  compareOpen: boolean;
  processingRound: boolean;
  setUser: (user: User | null) => void;
  setCandidates: (candidates: Candidate[]) => void;
  toggleCandidateSelection: (id: string) => void;
  clearSelection: () => void;
  setCompareOpen: (open: boolean) => void;
  setProcessingRound: (processing: boolean) => void;
  moveCandidateStatus: (id: string, status: Candidate['status']) => void;
  rehydrate: () => Promise<void>;
}

export const useStore = create<AppState>((set) => ({
  user: null,
  userLoading: true,
  candidates: [],
  selectedCandidates: [],
  compareOpen: false,
  processingRound: false,
  setUser: (user) => set({ user }),
  setCandidates: (candidates) => set({ candidates }),
  toggleCandidateSelection: (id) => set((state) => ({
    selectedCandidates: state.selectedCandidates.includes(id)
      ? state.selectedCandidates.filter((c) => c !== id)
      : [...state.selectedCandidates, id],
  })),
  clearSelection: () => set({ selectedCandidates: [] }),
  setCompareOpen: (open) => set({ compareOpen: open }),
  setProcessingRound: (processing) => set({ processingRound: processing }),
  moveCandidateStatus: (id, status) => set((state) => ({
    candidates: state.candidates.map((c) => c.id === id ? { ...c, status } : c),
  })),
  rehydrate: async () => {
    const token = localStorage.getItem('token');
    if (!token) { set({ userLoading: false }); return; }
    try {
      const res = await API.get('/auth/me');
      const data = getApiPayload<{
        _id: string;
        name: string;
        email: string;
        role: string;
        cgpa?: number;
        skills?: string[];
        profileScore?: number;
        resumeAnalysis?: ResumeAnalysis | null;
      }>(res);
      set({
        user: {
          id: data._id,
          name: data.name,
          email: data.email,
          role: data.role,
          cgpa: data.cgpa ?? 0,
          skills: data.skills ?? [],
          profileScore: data.profileScore ?? 0,
          resumeAnalysis: data.resumeAnalysis ?? null,
        },
        userLoading: false,
      });
    } catch {
      localStorage.removeItem('token');
      set({ user: null, userLoading: false });
    }
  },
}));
