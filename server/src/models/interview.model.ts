import mongoose, { Schema, Document } from 'mongoose';

export type InterviewStatus = 'scheduled' | 'completed' | 'cancelled' | 'no_show';

export interface IInterview extends Document {
  applicationId: mongoose.Types.ObjectId;
  jobId: mongoose.Types.ObjectId;
  studentId: mongoose.Types.ObjectId;
  recruiterId: mongoose.Types.ObjectId;
  interviewerName: string;
  slotStart: Date;
  slotEnd: Date;
  meetingLink: string;
  status: InterviewStatus;
  notes: string;
  reminderSent: boolean;
  createdAt: Date;
}

const InterviewSchema = new Schema(
  {
    applicationId: { type: Schema.Types.ObjectId, ref: 'Application', required: true, index: true },
    jobId: { type: Schema.Types.ObjectId, ref: 'Job', required: true, index: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    recruiterId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    interviewerName: { type: String, default: '' },
    slotStart: { type: Date, required: true },
    slotEnd: { type: Date, required: true },
    meetingLink: { type: String, default: '' },
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'cancelled', 'no_show'],
      default: 'scheduled',
    },
    notes: { type: String, default: '' },
    reminderSent: { type: Boolean, default: false },
  },
  { timestamps: true }
);

InterviewSchema.index({ recruiterId: 1, slotStart: 1 });
InterviewSchema.index({ studentId: 1, status: 1 });

export default mongoose.model<IInterview>('Interview', InterviewSchema);
