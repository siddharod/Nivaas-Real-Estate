import mongoose, { Schema, type Document, type Model } from 'mongoose';

export type ListingPurpose = 'sale' | 'rent';
export type PropertyType = 'apartment' | 'villa' | 'plot' | 'commercial';
export type FurnishingStatus = 'unfurnished' | 'semi-furnished' | 'fully-furnished';
export type PossessionStatus = 'ready_to_move' | 'under_construction';
export type PropertyStatus =
  | 'pending'
  | 'active'
  | 'rejected'
  | 'sold'
  | 'rented'
  | 'archived';

export type PropertyVerificationStatus =
  | 'unverified'
  | 'pending'
  | 'verified'
  | 'rejected';

export interface IVerificationDocument {
  name: string;
  url: string;
  fileId: string;
  mimeType: string;
}

export interface IVerificationHistoryEntry {
  status: PropertyVerificationStatus;
  reviewedBy?: mongoose.Types.ObjectId;
  notes?: string;
  at: Date;
}

export interface INivaasVerification {
  status: PropertyVerificationStatus;
  ownershipType?: 'owner' | 'authorized_agent' | 'builder';
  submittedNotes?: string;
  submittedAt?: Date;
  reviewedAt?: Date;
  reviewedBy?: mongoose.Types.ObjectId;
  rejectionReason?: string;
  documents: IVerificationDocument[];
  history: IVerificationHistoryEntry[];
}

export interface IPropertyImage {
  url: string;
  fileId: string;
  thumbnailUrl?: string;
  caption?: string;
}

export interface IProperty extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  slug: string;
  description: string;
  purpose: ListingPurpose;
  propertyType: PropertyType;
  price: number;
  pricePerSqFt: number;
  location: {
    address: string;
    locality: string;
    city: string;
    state: string;
    pincode: string;
    coordinates: {
      type: 'Point';
      coordinates: [number, number]; // [lng, lat]
    };
  };
  specs: {
    bhk: number;
    bathrooms: number;
    balconies: number;
    carpetArea: number;
    builtUpArea?: number;
    furnishing: FurnishingStatus;
    parking: number;
    floorNumber?: number;
    totalFloors?: number;
    facing?: string;
  };
  amenities: string[];
  possessionStatus: PossessionStatus;
  possessionDate?: Date;
  reraNumber?: string;
  images: IPropertyImage[];
  owner: mongoose.Types.ObjectId;
  status: PropertyStatus;
  isFeatured: boolean;
  viewsCount: number;
  moderationNotes?: string;
  nivaasVerification: INivaasVerification;
  createdAt: Date;
  updatedAt: Date;
}

const propertyImageSchema = new Schema<IPropertyImage>(
  {
    url: { type: String, required: true },
    fileId: { type: String, required: true },
    thumbnailUrl: { type: String },
    caption: { type: String, maxlength: 120 },
  },
  { _id: false }
);

const propertySchema = new Schema<IProperty>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 4000,
    },
    purpose: {
      type: String,
      enum: ['sale', 'rent'],
      required: true,
      index: true,
    },
    propertyType: {
      type: String,
      enum: ['apartment', 'villa', 'plot', 'commercial'],
      required: true,
      index: true,
    },
    price: {
      type: Number,
      required: true,
      min: 1,
      index: true,
    },
    pricePerSqFt: {
      type: Number,
      default: 0,
      min: 0,
    },
    location: {
      address: { type: String, required: true, trim: true },
      locality: { type: String, required: true, trim: true, index: true },
      city: { type: String, required: true, trim: true, index: true },
      state: { type: String, required: true, trim: true },
      pincode: { type: String, required: true, trim: true },
      coordinates: {
        type: {
          type: String,
          enum: ['Point'],
          default: 'Point',
        },
        coordinates: {
          type: [Number],
          required: true,
          validate: {
            validator: (val: number[]) => val.length === 2,
            message: 'Coordinates must be [longitude, latitude]',
          },
        },
      },
    },
    specs: {
      bhk: { type: Number, required: true, min: 0, max: 20, index: true },
      bathrooms: { type: Number, required: true, min: 0, max: 20 },
      balconies: { type: Number, default: 0, min: 0, max: 20 },
      carpetArea: { type: Number, required: true, min: 1 },
      builtUpArea: { type: Number, min: 1 },
      furnishing: {
        type: String,
        enum: ['unfurnished', 'semi-furnished', 'fully-furnished'],
        default: 'unfurnished',
        index: true,
      },
      parking: { type: Number, default: 0, min: 0, max: 20 },
      floorNumber: { type: Number, min: 0 },
      totalFloors: { type: Number, min: 1 },
      facing: { type: String, trim: true },
    },
    amenities: {
      type: [String],
      default: [],
      index: true,
    },
    possessionStatus: {
      type: String,
      enum: ['ready_to_move', 'under_construction'],
      default: 'ready_to_move',
      index: true,
    },
    possessionDate: {
      type: Date,
    },
    reraNumber: {
      type: String,
      trim: true,
      uppercase: true,
    },
    images: {
      type: [propertyImageSchema],
      default: [],
      validate: {
        validator: (val: IPropertyImage[]) => val.length <= 4,
        message: 'A property can have at most 4 images',
      },
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['pending', 'active', 'rejected', 'sold', 'rented', 'archived'],
      default: 'active',
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    viewsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    moderationNotes: {
      type: String,
      trim: true,
    },
    nivaasVerification: {
      status: {
        type: String,
        enum: ['unverified', 'pending', 'verified', 'rejected'],
        default: 'unverified',
        index: true,
      },
      ownershipType: {
        type: String,
        enum: ['owner', 'authorized_agent', 'builder'],
      },
      submittedNotes: { type: String, trim: true, maxlength: 500 },
      submittedAt: { type: Date },
      reviewedAt: { type: Date },
      reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
      rejectionReason: { type: String, trim: true, maxlength: 500 },
      documents: {
        type: [
          new Schema<IVerificationDocument>(
            {
              name: { type: String, required: true },
              url: { type: String, required: true },
              fileId: { type: String, required: true },
              mimeType: { type: String, required: true },
            },
            { _id: false }
          ),
        ],
        default: [],
      },
      history: {
        type: [
          new Schema<IVerificationHistoryEntry>(
            {
              status: {
                type: String,
                enum: ['unverified', 'pending', 'verified', 'rejected'],
                required: true,
              },
              reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
              notes: { type: String, trim: true },
              at: { type: Date, default: Date.now },
            },
            { _id: false }
          ),
        ],
        default: [],
      },
    },
  },
  {
    timestamps: true,
  }
);

propertySchema.pre('save', function computePricePerSqFt(next) {
  if (this.specs?.carpetArea > 0 && this.price > 0) {
    this.pricePerSqFt = Math.round(this.price / this.specs.carpetArea);
  }
  next();
});

propertySchema.index({ status: 1, purpose: 1, 'location.city': 1, price: 1 });
propertySchema.index({ status: 1, 'location.city': 1, 'location.locality': 1, propertyType: 1 });
propertySchema.index({ status: 1, propertyType: 1, 'specs.bhk': 1, possessionStatus: 1 });
propertySchema.index({ 'nivaasVerification.status': 1, createdAt: -1 });
propertySchema.index({ createdAt: -1 });
propertySchema.index({ 'location.coordinates': '2dsphere' });
propertySchema.index({
  title: 'text',
  description: 'text',
  'location.locality': 'text',
  'location.city': 'text',
});

export const Property: Model<IProperty> =
  mongoose.models.Property ?? mongoose.model<IProperty>('Property', propertySchema);
