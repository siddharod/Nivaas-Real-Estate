import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IRecentlyViewed extends Document {
  user: mongoose.Types.ObjectId;
  property: mongoose.Types.ObjectId;
  viewedAt: Date;
}

const recentlyViewedSchema = new Schema<IRecentlyViewed>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  property: { type: Schema.Types.ObjectId, ref: 'Property', required: true },
  viewedAt: { type: Date, default: Date.now, index: true },
});

recentlyViewedSchema.index({ user: 1, property: 1 }, { unique: true });

export const RecentlyViewed: Model<IRecentlyViewed> =
  mongoose.models.RecentlyViewed ??
  mongoose.model<IRecentlyViewed>('RecentlyViewed', recentlyViewedSchema);
