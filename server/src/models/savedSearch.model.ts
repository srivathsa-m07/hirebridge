import mongoose, { Schema, Document } from 'mongoose';

export interface ISavedSearch extends Document {
  recruiterId: mongoose.Types.ObjectId;
  name: string;
  jobId?: string;
  filters: Record<string, unknown>;
  createdAt: Date;
}

const SavedSearchSchema = new Schema(
  {
    recruiterId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true },
    jobId: { type: String, default: '' },
    filters: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export default mongoose.model<ISavedSearch>('SavedSearch', SavedSearchSchema);
