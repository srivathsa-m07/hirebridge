import mongoose, { Schema, Document } from 'mongoose';

export type NotificationCategory = 'pipeline' | 'application' | 'interview' | 'system' | 'collaboration';
export type NotificationPriority = 'low' | 'normal' | 'high';

export interface INotification extends Document {
  userId: mongoose.Types.ObjectId;
  type: string;
  category: NotificationCategory;
  priority: NotificationPriority;
  title: string;
  message: string;
  read: boolean;
  meta?: Record<string, string>;
  createdAt: Date;
}

const NotificationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, required: true },
    category: {
      type: String,
      enum: ['pipeline', 'application', 'interview', 'system', 'collaboration'],
      default: 'system',
    },
    priority: { type: String, enum: ['low', 'normal', 'high'], default: 'normal' },
    title: { type: String, required: true },
    message: { type: String, required: true },
    read: { type: Boolean, default: false },
    meta: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

NotificationSchema.index({ userId: 1, read: 1, createdAt: -1 });

export default mongoose.model<INotification>('Notification', NotificationSchema);
