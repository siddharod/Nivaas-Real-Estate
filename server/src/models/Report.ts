import mongoose, { Schema, type Document, type Model } from 'mongoose';

export type ReportReason =
  | 'fake_listing'
  | 'incorrect_price'
  | 'sold_out'
  | 'spam'
  | 'inappropriate'
  | 'other';

export type ReportStatus = 'open' | 'under_review' | 'resolved' | 'dismissed';

export interface IReport extends Document {
  property: mongoose.Types.ObjectId;
  reporter?: mongoose.Types.ObjectId;
  reason: ReportReason;
  details: string;
  status: ReportStatus;
  adminNotes?: string;
  resolvedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const reportSchema = new Schema<IReport>(
  {
    property: { type: Schema.Types.ObjectId, ref: 'Property', required: true, index: true },
    reporter: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    reason: {
      type: String,
      enum: ['fake_listing', 'incorrect_price', 'sold_out', 'spam', 'inappropriate', 'other'],
      required: true,
    },
    details: { type: String, required: true, trim: true, maxlength: 1000 },
    status: {
      type: String,
      enum: ['open', 'under_review', 'resolved', 'dismissed'],
      default: 'open',
      index: true,
    },
    adminNotes: { type: String, trim: true, maxlength: 500 },
    resolvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const Report: Model<IReport> =
  mongoose.models.Report ?? mongoose.model<IReport>('Report', reportSchema);
