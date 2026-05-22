import mongoose, { Schema, Document } from 'mongoose';
import type { JobMatchInsightsDoc } from '../types/ai-insights';
import type { DecisionHistoryDoc, RecruiterNoteDoc } from '../types/phase3';
import type { CollaborationCommentDoc } from '../types/phase4';

export type ApplicationStage = string;

export interface IRoundScore {
  round: string;
  score: number;
}

const JobMatchInsightsSchema = new Schema<JobMatchInsightsDoc>(
  {
    compatibilityPercent: { type: Number, default: 0 },
    matchedSkills: { type: [String], default: [] },
    missingSkills: { type: [String], default: [] },
    recruiterInsights: { type: String, default: '' },
    candidateStrengths: { type: [String], default: [] },
    aiSummary: { type: String, default: '' },
    generatedAt: { type: Date },
  },
  { _id: false }
);

const RecruiterNoteSchema = new Schema<RecruiterNoteDoc>(
  {
    authorId: { type: String, required: true },
    authorName: { type: String, required: true },
    content: { type: String, required: true },
    concern: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const CollaborationCommentSchema = new Schema<CollaborationCommentDoc>(
  {
    authorId: { type: String, required: true },
    authorName: { type: String, required: true },
    authorRole: { type: String, default: 'recruiter' },
    content: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const DecisionHistorySchema = new Schema<DecisionHistoryDoc>(
  {
    action: { type: String, required: true },
    stage: { type: String, default: '' },
    note: { type: String, default: '' },
    recruiterId: { type: String, required: true },
    recruiterName: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

export interface IApplication extends Document {
  studentId: mongoose.Types.ObjectId;
  jobId: mongoose.Types.ObjectId;
  atsScore: number;
  stage: string;
  roundScores: IRoundScore[];
  totalScore: number;
  feedback: string;
  jobMatchInsights?: JobMatchInsightsDoc;
  recruiterNotes?: RecruiterNoteDoc[];
  decisionHistory?: DecisionHistoryDoc[];
  collaborationComments?: CollaborationCommentDoc[];
  createdAt: Date;
}

const RoundScoreSchema = new Schema<IRoundScore>(
  {
    round: { type: String, required: true },
    score: { type: Number, required: true },
  },
  { _id: false }
);

const ApplicationSchema: Schema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    jobId: { type: Schema.Types.ObjectId, ref: 'Job', required: true },
    atsScore: { type: Number, default: 0 },
    stage: { type: String, default: 'Applied' },
    roundScores: { type: [RoundScoreSchema], default: [] },
    totalScore: { type: Number, default: 0 },
    feedback: { type: String, default: '' },
    jobMatchInsights: { type: JobMatchInsightsSchema, default: undefined },
    recruiterNotes: { type: [RecruiterNoteSchema], default: [] },
    decisionHistory: { type: [DecisionHistorySchema], default: [] },
    collaborationComments: { type: [CollaborationCommentSchema], default: [] },
  },
  { timestamps: true }
);

ApplicationSchema.index({ studentId: 1, jobId: 1 }, { unique: true });
ApplicationSchema.index({ jobId: 1, stage: 1 });
ApplicationSchema.index({ jobId: 1, createdAt: -1 });
ApplicationSchema.index({ jobId: 1, totalScore: -1, atsScore: -1 });
ApplicationSchema.index({ jobId: 1, stage: 1, totalScore: -1 });

export default mongoose.model<IApplication>('Application', ApplicationSchema);
