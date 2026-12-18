import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface ISavedSearchFilters {
  q?: string;
  city?: string;
  locality?: string;
  purpose?: 'sale' | 'rent';
  propertyType?: 'apartment' | 'villa' | 'plot' | 'commercial';
  minPrice?: number;
  maxPrice?: number;
  bhk?: number;
  minCarpetArea?: number;
  furnishing?: 'unfurnished' | 'semi-furnished' | 'fully-furnished';
  possessionStatus?: 'ready_to_move' | 'under_construction';
  amenities?: string[];
}

export interface ISavedSearch extends Document {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  name: string;
  filters: ISavedSearchFilters;
  notificationsEnabled: boolean;
  emailAlertsEnabled: boolean;
  matchedPropertyIds: mongoose.Types.ObjectId[];
  lastMatchedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const savedSearchSchema = new Schema<ISavedSearch>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    filters: {
      q: { type: String, trim: true },
      city: { type: String, trim: true },
      locality: { type: String, trim: true },
      purpose: { type: String, enum: ['sale', 'rent'] },
      propertyType: { type: String, enum: ['apartment', 'villa', 'plot', 'commercial'] },
      minPrice: { type: Number, min: 0 },
      maxPrice: { type: Number, min: 0 },
      bhk: { type: Number, min: 0 },
      minCarpetArea: { type: Number, min: 0 },
      furnishing: {
        type: String,
        enum: ['unfurnished', 'semi-furnished', 'fully-furnished'],
      },
      possessionStatus: {
        type: String,
        enum: ['ready_to_move', 'under_construction'],
      },
      amenities: { type: [String], default: [] },
    },
    notificationsEnabled: { type: Boolean, default: true, index: true },
    emailAlertsEnabled: { type: Boolean, default: true },
    matchedPropertyIds: {
      type: [{ type: Schema.Types.ObjectId, ref: 'Property' }],
      default: [],
    },
    lastMatchedAt: { type: Date },
  },
  { timestamps: true }
);

savedSearchSchema.index({ notificationsEnabled: 1, 'filters.purpose': 1, 'filters.city': 1 });
savedSearchSchema.index({ user: 1, createdAt: -1 });

export const SavedSearch: Model<ISavedSearch> =
  mongoose.models.SavedSearch ??
  mongoose.model<ISavedSearch>('SavedSearch', savedSearchSchema);
