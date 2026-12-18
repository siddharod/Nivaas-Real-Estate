import mongoose from 'mongoose';
import { Appointment, type IAppointment } from '../models/Appointment.js';
import { Property } from '../models/Property.js';
import type { IUser } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import {
  VIEWING_TIME_SLOTS,
  type CreateAppointmentInput,
  type UpdateAppointmentStatusInput,
} from '../validators/appointmentValidators.js';
import { sendAppointmentNotificationEmail } from './emailService.js';
import { createNotification } from './notificationService.js';

function isPastDate(dateStr: string): boolean {
  const today = new Date();
  const todayStr = today.toISOString().slice(0, 10);
  return dateStr < todayStr;
}

export async function getAvailableSlots(propertyId: string, date: string) {
  if (!mongoose.Types.ObjectId.isValid(propertyId)) {
    throw new AppError('Invalid property identifier.', 400, 'INVALID_ID');
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new AppError('Date must use YYYY-MM-DD format.', 400, 'INVALID_DATE');
  }

  const booked = await Appointment.find({
    property: propertyId,
    scheduledDate: date,
    status: { $in: ['pending', 'confirmed'] },
  })
    .select('timeSlot')
    .lean();

  const bookedSet = new Set(booked.map((b) => b.timeSlot));

  return VIEWING_TIME_SLOTS.map((slot) => ({
    timeSlot: slot,
    isAvailable: !bookedSet.has(slot) && !isPastDate(date),
  }));
}

export async function bookAppointment(
  input: CreateAppointmentInput,
  requester?: IUser
): Promise<IAppointment> {
  if (!mongoose.Types.ObjectId.isValid(input.propertyId)) {
    throw new AppError('Invalid property identifier.', 400, 'INVALID_ID');
  }
  if (isPastDate(input.scheduledDate)) {
    throw new AppError(
      'Viewing date cannot be in the past.',
      400,
      'PAST_DATE_NOT_ALLOWED'
    );
  }

  const property = await Property.findById(input.propertyId).populate(
    'owner',
    'name email'
  );
  if (!property || property.status !== 'active') {
    throw new AppError(
      'Property is unavailable for viewing bookings.',
      404,
      'PROPERTY_UNAVAILABLE'
    );
  }

  const name = input.guestName || requester?.name;
  const email = input.guestEmail || requester?.email;
  const phone = input.guestPhone || requester?.phone;

  if (!name || !email || !phone) {
    throw new AppError(
      'Visitor name, email, and 10-digit mobile number are required to book a viewing.',
      400,
      'VISITOR_CONTACT_REQUIRED'
    );
  }

  const existing = await Appointment.findOne({
    property: property._id,
    scheduledDate: input.scheduledDate,
    timeSlot: input.timeSlot,
    status: { $in: ['pending', 'confirmed'] },
  });

  if (existing) {
    throw new AppError(
      'This viewing slot is already booked. Please choose another time.',
      409,
      'SLOT_UNAVAILABLE'
    );
  }

  const ownerDoc = property.owner as unknown as {
    _id: mongoose.Types.ObjectId;
    name: string;
    email: string;
  };

  let appointment: IAppointment;
  try {
    appointment = await Appointment.create({
      property: property._id,
      owner: ownerDoc._id,
      requester: requester?._id,
      guestInfo: { name, email, phone },
      scheduledDate: input.scheduledDate,
      timeSlot: input.timeSlot,
      notes: input.notes,
      status: 'pending',
    });
  } catch (err: unknown) {
    if (
      typeof err === 'object' &&
      err !== null &&
      (err as { code?: number }).code === 11000
    ) {
      throw new AppError(
        'This viewing slot was just reserved. Please select another slot.',
        409,
        'SLOT_UNAVAILABLE'
      );
    }
    throw err;
  }

  const localityCity = `${property.location.locality}, ${property.location.city}`;

  // Persistent notification for property owner
  createNotification({
    userId: ownerDoc._id,
    type: 'appointment_updated',
    title: 'New Viewing Request',
    message: `${name} requested a viewing for "${property.title}" on ${input.scheduledDate} at ${input.timeSlot} IST.`,
    link: '/appointments',
    metadata: { appointmentId: appointment._id.toString(), propertyId: property._id.toString() },
  }).catch(() => undefined);

  if (requester?._id) {
    createNotification({
      userId: requester._id,
      type: 'appointment_updated',
      title: 'Viewing Slot Requested',
      message: `Your viewing request for "${property.title}" on ${input.scheduledDate} at ${input.timeSlot} IST was submitted.`,
      link: '/appointments',
      metadata: { appointmentId: appointment._id.toString(), propertyId: property._id.toString() },
    }).catch(() => undefined);
  }

  // Send confirmation email to visitor & notification to owner
  Promise.allSettled([
    sendAppointmentNotificationEmail({
      to: email,
      recipientName: name,
      propertyTitle: property.title,
      localityCity,
      scheduledDate: input.scheduledDate,
      timeSlot: input.timeSlot,
      statusLabel: 'Requested',
      note: 'The property owner or advisor will confirm your viewing shortly.',
    }),
    ownerDoc.email
      ? sendAppointmentNotificationEmail({
          to: ownerDoc.email,
          recipientName: ownerDoc.name,
          propertyTitle: property.title,
          localityCity,
          scheduledDate: input.scheduledDate,
          timeSlot: input.timeSlot,
          statusLabel: 'Requested',
          note: `Visitor: ${name} (${phone})`,
        })
      : Promise.resolve(),
  ]).catch(() => undefined);

  return appointment.populate([
    { path: 'property', select: 'title slug location price purpose images' },
    { path: 'owner', select: 'name email phone role agencyName' },
  ]);
}

export async function getUserAppointments(user: IUser) {
  const [requested, received] = await Promise.all([
    Appointment.find({
      $or: [{ requester: user._id }, { 'guestInfo.email': user.email }],
    })
      .populate('property', 'title slug location price purpose images')
      .populate('owner', 'name email phone agencyName')
      .sort({ scheduledDate: -1, createdAt: -1 })
      .lean(),
    Appointment.find({ owner: user._id })
      .populate('property', 'title slug location price purpose images')
      .populate('requester', 'name email phone')
      .sort({ scheduledDate: -1, createdAt: -1 })
      .lean(),
  ]);

  return { requested, received };
}

export async function changeAppointmentStatus(
  appointmentId: string,
  user: IUser,
  input: UpdateAppointmentStatusInput
): Promise<IAppointment> {
  if (!mongoose.Types.ObjectId.isValid(appointmentId)) {
    throw new AppError('Invalid appointment identifier.', 400, 'INVALID_ID');
  }

  const appointment = await Appointment.findById(appointmentId).populate(
    'property',
    'title location'
  );
  if (!appointment) {
    throw new AppError('Appointment not found.', 404, 'APPOINTMENT_NOT_FOUND');
  }

  const isOwner = appointment.owner.toString() === user._id.toString();
  const isRequester =
    appointment.requester?.toString() === user._id.toString() ||
    appointment.guestInfo.email === user.email;
  const isAdmin = user.role === 'admin';

  if (input.status === 'confirmed') {
    if (!isOwner && !isAdmin) {
      throw new AppError(
        'Only the property owner or an administrator can confirm an appointment.',
        403,
        'FORBIDDEN'
      );
    }
    if (appointment.status === 'cancelled') {
      throw new AppError(
        'Cancelled appointments cannot be confirmed.',
        400,
        'INVALID_STATUS_TRANSITION'
      );
    }
    appointment.status = 'confirmed';
  } else if (input.status === 'cancelled') {
    if (!isOwner && !isRequester && !isAdmin) {
      throw new AppError(
        'You do not have permission to cancel this appointment.',
        403,
        'FORBIDDEN'
      );
    }
    appointment.status = 'cancelled';
    appointment.cancelledBy = isAdmin ? 'admin' : isOwner ? 'owner' : 'requester';
    appointment.cancellationReason = input.cancellationReason;
  }

  await appointment.save();

  const propDoc = appointment.property as unknown as {
    title: string;
    location: { locality: string; city: string };
  };

  if (appointment.requester) {
    createNotification({
      userId: appointment.requester,
      type: input.status === 'confirmed' ? 'appointment_confirmed' : 'appointment_cancelled',
      title: input.status === 'confirmed' ? 'Viewing Confirmed' : 'Viewing Cancelled',
      message: `Your viewing for "${propDoc.title}" on ${appointment.scheduledDate} at ${appointment.timeSlot} IST was ${input.status}.`,
      link: '/appointments',
      metadata: { appointmentId: appointment._id.toString() },
    }).catch(() => undefined);
  }

  if (input.status === 'cancelled' && isRequester && !isOwner) {
    createNotification({
      userId: appointment.owner,
      type: 'appointment_cancelled',
      title: 'Visitor Cancelled Viewing',
      message: `${appointment.guestInfo.name} cancelled the viewing for "${propDoc.title}" on ${appointment.scheduledDate} at ${appointment.timeSlot} IST.`,
      link: '/appointments',
      metadata: { appointmentId: appointment._id.toString() },
    }).catch(() => undefined);
  }

  sendAppointmentNotificationEmail({
    to: appointment.guestInfo.email,
    recipientName: appointment.guestInfo.name,
    propertyTitle: propDoc.title,
    localityCity: `${propDoc.location.locality}, ${propDoc.location.city}`,
    scheduledDate: appointment.scheduledDate,
    timeSlot: appointment.timeSlot,
    statusLabel: input.status === 'confirmed' ? 'Confirmed' : 'Cancelled',
    note: input.cancellationReason,
  }).catch(() => undefined);

  return appointment;
}
