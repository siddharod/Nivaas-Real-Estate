import mongoose, { Schema, type Document, type Model } from 'mongoose';

export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled';

export interface IAppointment extends Document {
  _id: mongoose.Types.ObjectId;
  property: mongoose.Types.ObjectId;
  owner: mongoose.Types.ObjectId;
  requester?: mongoose.Types.ObjectId;
  guestInfo: {
    name: string;
    email: string;
    phone: string;
  };
  scheduledDate: string; // YYYY-MM-DD
  timeSlot: string;
  notes?: string;
  status: AppointmentStatus;
  cancelledBy?: 'requester' | 'owner' | 'admin';
  cancellationReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const appointmentSchema = new Schema<IAppointment>(
  {
    property: {
      type: Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
      index: true,
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    requester: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    guestInfo: {
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, lowercase: true, trim: true },
      phone: { type: String, required: true, trim: true },
    },
    scheduledDate: {
      type: String,
      required: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, 'scheduledDate must use YYYY-MM-DD format'],
    },
    timeSlot: {
      type: String,
      required: true,
      enum: ['10:00', '11:30', '14:00', '16:00', '17:30'],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled'],
      default: 'pending',
      index: true,
    },
    cancelledBy: {
      type: String,
      enum: ['requester', 'owner', 'admin'],
    },
    cancellationReason: {
      type: String,
      trim: true,
      maxlength: 300,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent double-booking of an active/pending viewing slot on the same property
appointmentSchema.index(
  { property: 1, scheduledDate: 1, timeSlot: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ['pending', 'confirmed'] } },
  }
);
appointmentSchema.index({ owner: 1, status: 1, scheduledDate: 1 });
appointmentSchema.index({ requester: 1, scheduledDate: -1 });

export const Appointment: Model<IAppointment> =
  mongoose.models.Appointment ??
  mongoose.model<IAppointment>('Appointment', appointmentSchema);
