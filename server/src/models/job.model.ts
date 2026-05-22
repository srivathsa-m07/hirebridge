import mongoose, { Schema, Document } from 'mongoose';

export interface IJobRound {
  title: string;
  description: string;
  maxScore: number;
}

export interface IJob extends Document {
  title: string;
  description: string;
  company: string;
  location: string;
  type: string;
  salary: string;
  skillsRequired: string[];
  minCGPA: number;
  positions: number;
  rounds: IJobRound[];
  deadline: string;
  recruiterId: mongoose.Types.ObjectId;
  status: 'active' | 'closed';
  pipelineCompleted: boolean;
  createdAt: Date;
}

const JobRoundSchema = new Schema<IJobRound>(
  {
    title: { type: String, required: true },
    description: { type: String, default: '' },
    maxScore: { type: Number, default: 100 },
  },
  { _id: false }
);

const JobSchema: Schema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: '' },
    company: { type: String, default: 'HireBridge' },
    location: { type: String, default: '' },
    type: { type: String, default: 'Full-time' },
    salary: { type: String, default: '' },
    skillsRequired: { type: [String], default: [] },
    minCGPA: { type: Number, default: 0 },
    positions: { type: Number, default: 1 },
    rounds: { type: [JobRoundSchema], default: [] },
    deadline: { type: String, default: '' },
    recruiterId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['active', 'closed'], default: 'active' },
    pipelineCompleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

JobSchema.index({ status: 1, createdAt: -1 });
JobSchema.index({ recruiterId: 1, status: 1, createdAt: -1 });

export default mongoose.model<IJob>('Job', JobSchema);
