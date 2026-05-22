import mongoose, { Schema, Document } from 'mongoose';
import type { ResumeAnalysisDoc } from '../types/ai-insights';

const ProjectItemSchema = new Schema(
  {
    name: { type: String, default: '' },
    description: { type: String, default: '' },
    tech: { type: [String], default: [] },
  },
  { _id: false }
);

const ResumeAnalysisSchema = new Schema<ResumeAnalysisDoc>(
  {
    professionalSummary: { type: String, default: '' },
    strengths: { type: [String], default: [] },
    weaknesses: { type: [String], default: [] },
    missingSkills: { type: [String], default: [] },
    improvementSuggestions: { type: [String], default: [] },
    recommendedLearningFocus: { type: [String], default: [] },
    generatedAt: { type: Date },
  },
  { _id: false }
);

export interface ResumeIntegrityDoc {
  riskScore: number;
  warnings: string[];
  flags: string[];
  checkedAt: Date;
}

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  role: string;
  cgpa: number;
  skills: string[];
  resumeText: string;
  profileScore: number;
  education?: string;
  certifications?: string[];
  projects?: { name: string; description: string; tech: string[] }[];
  github?: string;
  linkedin?: string;
  experience?: string;
  achievements?: string[];
  resumeAnalysis?: ResumeAnalysisDoc;
  resumeIntegrity?: ResumeIntegrityDoc;
  createdAt: Date;
}

const UserSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ['student', 'recruiter', 'senior_recruiter', 'hiring_manager', 'placement_officer', 'admin'],
      required: true,
    },
    cgpa: { type: Number, default: 0 },
    skills: { type: [String], default: [] },
    resumeText: { type: String, default: '' },
    profileScore: { type: Number, default: 0 },
    education: { type: String, default: '' },
    certifications: { type: [String], default: [] },
    projects: { type: [ProjectItemSchema], default: [] },
    github: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    experience: { type: String, default: '' },
    achievements: { type: [String], default: [] },
    resumeAnalysis: { type: ResumeAnalysisSchema, default: undefined },
    resumeIntegrity: {
      type: {
        riskScore: { type: Number, default: 0 },
        warnings: { type: [String], default: [] },
        flags: { type: [String], default: [] },
        checkedAt: { type: Date },
      },
      default: undefined,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IUser>('User', UserSchema);
