import { create } from 'zustand';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'recruiter';
  avatar?: string;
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
  posted: string;
  applicants: number;
  status: 'active' | 'closed';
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
  avatar?: string;
}

export interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  status: 'applied' | 'reviewing' | 'shortlisted' | 'rejected';
  appliedDate: string;
}

interface AppState {
  user: User | null;
  jobs: Job[];
  candidates: Candidate[];
  applications: Application[];
  selectedCandidates: string[];
  compareOpen: boolean;
  processingRound: boolean;
  setUser: (user: User | null) => void;
  toggleCandidateSelection: (id: string) => void;
  clearSelection: () => void;
  setCompareOpen: (open: boolean) => void;
  setProcessingRound: (processing: boolean) => void;
  moveCandidateStatus: (id: string, status: Candidate['status']) => void;
}

export const useStore = create<AppState>((set) => ({
  user: { id: '1', name: 'Alex Morgan', email: 'alex@hirebridge.io', role: 'recruiter' },
  jobs: [
    { id: '1', title: 'Senior Frontend Engineer', company: 'HireBridge', location: 'San Francisco, CA', type: 'Full-time', salary: '$150k - $200k', description: 'Build next-gen ATS interfaces with React and TypeScript.', requirements: ['React', 'TypeScript', 'Tailwind CSS', '5+ years'], posted: '2 days ago', applicants: 48, status: 'active' },
    { id: '2', title: 'ML Engineer', company: 'HireBridge', location: 'Remote', type: 'Full-time', salary: '$160k - $220k', description: 'Develop ML models for candidate ranking and matching.', requirements: ['Python', 'TensorFlow', 'NLP', '3+ years'], posted: '5 days ago', applicants: 32, status: 'active' },
    { id: '3', title: 'Backend Developer', company: 'HireBridge', location: 'New York, NY', type: 'Full-time', salary: '$130k - $180k', description: 'Design scalable APIs for the ATS platform.', requirements: ['Node.js', 'MongoDB', 'REST APIs', '4+ years'], posted: '1 week ago', applicants: 56, status: 'active' },
    { id: '4', title: 'UX Designer', company: 'HireBridge', location: 'Austin, TX', type: 'Contract', salary: '$80/hr', description: 'Create intuitive hiring workflows.', requirements: ['Figma', 'User Research', 'Design Systems'], posted: '3 days ago', applicants: 21, status: 'active' },
  ],
  candidates: [
    { id: '1', name: 'Priya Sharma', email: 'priya@email.com', cgpa: 9.2, skills: ['React', 'TypeScript', 'Node.js', 'MongoDB'], projects: [{ name: 'E-Commerce Platform', description: 'Full-stack marketplace with payment integration', tech: ['React', 'Node.js', 'Stripe'] }, { name: 'Chat Application', description: 'Real-time messaging with WebSockets', tech: ['Socket.io', 'Express', 'Redis'] }], experience: '2 years', education: 'B.Tech CS - IIT Delhi', status: 'inbound', score: 92 },
    { id: '2', name: 'Rahul Verma', email: 'rahul@email.com', cgpa: 8.7, skills: ['Python', 'TensorFlow', 'AWS', 'Docker'], projects: [{ name: 'Sentiment Analyzer', description: 'NLP model for social media analysis', tech: ['Python', 'BERT', 'Flask'] }], experience: '3 years', education: 'M.Tech AI - IIT Bombay', status: 'inbound', score: 87 },
    { id: '3', name: 'Ananya Patel', email: 'ananya@email.com', cgpa: 9.5, skills: ['Java', 'Spring Boot', 'Kubernetes', 'PostgreSQL'], projects: [{ name: 'Microservices Platform', description: 'Distributed system with service mesh', tech: ['Java', 'K8s', 'Istio'] }, { name: 'CI/CD Pipeline', description: 'Automated deployment framework', tech: ['Jenkins', 'Docker', 'Terraform'] }], experience: '4 years', education: 'B.Tech CS - NIT Trichy', status: 'validated', score: 95 },
    { id: '4', name: 'Vikram Singh', email: 'vikram@email.com', cgpa: 8.3, skills: ['React', 'Next.js', 'GraphQL', 'Tailwind'], projects: [{ name: 'Dashboard Builder', description: 'Drag-and-drop analytics dashboard', tech: ['React', 'D3.js', 'GraphQL'] }], experience: '1 year', education: 'B.Tech IT - BITS Pilani', status: 'inbound', score: 83 },
    { id: '5', name: 'Sneha Gupta', email: 'sneha@email.com', cgpa: 9.0, skills: ['Flutter', 'Dart', 'Firebase', 'REST APIs'], projects: [{ name: 'Health Tracker', description: 'Cross-platform health monitoring app', tech: ['Flutter', 'Firebase', 'ML Kit'] }], experience: '2 years', education: 'B.Tech CS - VIT', status: 'validated', score: 90 },
    { id: '6', name: 'Arjun Reddy', email: 'arjun@email.com', cgpa: 9.8, skills: ['C++', 'Python', 'ML', 'System Design'], projects: [{ name: 'Compiler Design', description: 'Custom programming language compiler', tech: ['C++', 'LLVM'] }, { name: 'Recommendation Engine', description: 'Collaborative filtering system', tech: ['Python', 'Spark', 'Redis'] }], experience: '5 years', education: 'M.Tech CS - IISc Bangalore', status: 'ranked', score: 98 },
    { id: '7', name: 'Meera Krishnan', email: 'meera@email.com', cgpa: 8.9, skills: ['Vue.js', 'Python', 'Django', 'PostgreSQL'], projects: [{ name: 'LMS Platform', description: 'Learning management system for universities', tech: ['Vue.js', 'Django', 'Celery'] }], experience: '3 years', education: 'B.Tech CS - Anna University', status: 'ranked', score: 89 },
    { id: '8', name: 'Karthik Nair', email: 'karthik@email.com', cgpa: 8.5, skills: ['Go', 'Rust', 'Distributed Systems', 'gRPC'], projects: [{ name: 'Message Queue', description: 'High-throughput distributed message broker', tech: ['Go', 'Raft', 'Protocol Buffers'] }], experience: '4 years', education: 'M.Tech CS - IIT Madras', status: 'validated', score: 85 },
  ],
  applications: [
    { id: '1', jobId: '1', jobTitle: 'Senior Frontend Engineer', company: 'HireBridge', status: 'reviewing', appliedDate: '2026-03-25' },
    { id: '2', jobId: '2', jobTitle: 'ML Engineer', company: 'HireBridge', status: 'applied', appliedDate: '2026-03-28' },
    { id: '3', jobId: '4', jobTitle: 'UX Designer', company: 'HireBridge', status: 'shortlisted', appliedDate: '2026-03-20' },
  ],
  selectedCandidates: [],
  compareOpen: false,
  processingRound: false,
  setUser: (user) => set({ user }),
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
}));
