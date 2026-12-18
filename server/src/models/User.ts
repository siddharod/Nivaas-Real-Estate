import mongoose, { Schema, type Document, type Model } from 'mongoose';
import type { UserRole } from '../utils/tokenUtils.js';

export interface IAvatar {
  url: string;
  fileId: string;
}

export interface INotificationPreferences {
  emailAlerts: boolean;
  appointmentUpdates: boolean;
  messageAlerts: boolean;
  verificationUpdates: boolean;
  savedSearchAlerts: boolean;
}

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  phone?: string;
  role: UserRole;
  avatar?: IAvatar;
  bio?: string;
  agencyName?: string;
  reraId?: string;
  city?: string;
  isVerified: boolean;
  isActive: boolean;
  notificationPreferences: INotificationPreferences;
  resetPasswordTokenHash?: string;
  resetPasswordExpires?: Date;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  toPublicJSON(): Record<string, unknown>;
}

const avatarSchema = new Schema<IAvatar>(
  {
    url: { type: String, required: true },
    fileId: { type: String, required: true },
  },
  { _id: false }
);

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    phone: {
      type: String,
      trim: true,
    },
    role: {
      type: String,
      enum: ['buyer', 'seller', 'agent', 'admin'],
      default: 'buyer',
      index: true,
    },
    avatar: {
      type: avatarSchema,
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [500, 'Bio cannot exceed 500 characters'],
    },
    agencyName: {
      type: String,
      trim: true,
      maxlength: [120, 'Agency name cannot exceed 120 characters'],
    },
    reraId: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: [40, 'RERA ID cannot exceed 40 characters'],
    },
    city: {
      type: String,
      trim: true,
      maxlength: [80, 'City cannot exceed 80 characters'],
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    notificationPreferences: {
      emailAlerts: { type: Boolean, default: true },
      appointmentUpdates: { type: Boolean, default: true },
      messageAlerts: { type: Boolean, default: true },
      verificationUpdates: { type: Boolean, default: true },
      savedSearchAlerts: { type: Boolean, default: true },
    },
    resetPasswordTokenHash: {
      type: String,
      select: false,
    },
    resetPasswordExpires: {
      type: Date,
      select: false,
    },
    lastLoginAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.methods.toPublicJSON = function toPublicJSON(this: IUser) {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    phone: this.phone ?? '',
    role: this.role,
    avatar: this.avatar ?? null,
    bio: this.bio ?? '',
    agencyName: this.agencyName ?? '',
    reraId: this.reraId ?? '',
    city: this.city ?? '',
    isVerified: this.isVerified,
    isActive: this.isActive,
    notificationPreferences: this.notificationPreferences ?? {
      emailAlerts: true,
      appointmentUpdates: true,
      messageAlerts: true,
      verificationUpdates: true,
      savedSearchAlerts: true,
    },
    lastLoginAt: this.lastLoginAt ?? null,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export const User: Model<IUser> =
  mongoose.models.User ?? mongoose.model<IUser>('User', userSchema);
