import mongoose from 'mongoose';
import { Property } from '../models/Property.js';
import type { IUser } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { sendVerificationStatusEmail } from './emailService.js';
import { uploadVerificationDocuments } from './imageService.js';
import { createNotification } from './notificationService.js';

export async function submitPropertyVerification(
  propertyId: string,
  user: IUser,
  payload: {
    ownershipType: 'owner' | 'authorized_agent' | 'builder';
    submittedNotes?: string;
  },
  files: Express.Multer.File[]
) {
  if (!mongoose.Types.ObjectId.isValid(propertyId)) {
    throw new AppError('Invalid property ID.', 400, 'INVALID_ID');
  }

  const property = await Property.findById(propertyId);
  if (!property) {
    throw new AppError('Property not found.', 404, 'PROPERTY_NOT_FOUND');
  }

  const isOwner = property.owner.toString() === user._id.toString();
  if (!isOwner && user.role !== 'admin') {
    throw new AppError(
      'Only the property owner or authorized agent can submit verification.',
      403,
      'FORBIDDEN'
    );
  }

  if (property.nivaasVerification?.status === 'pending') {
    throw new AppError(
      'A verification review is already pending for this listing.',
      400,
      'VERIFICATION_ALREADY_PENDING'
    );
  }

  if (files.length === 0) {
    throw new AppError(
      'Please upload at least one supporting document (e.g. Title Deed, Tax Receipt, or Authorization Letter).',
      400,
      'DOCUMENTS_REQUIRED'
    );
  }

  const uploadedDocs = await uploadVerificationDocuments(files);
  const now = new Date();
  const prevHistory = property.nivaasVerification?.history ?? [];

  property.nivaasVerification = {
    status: 'pending',
    ownershipType: payload.ownershipType,
    submittedNotes: payload.submittedNotes,
    submittedAt: now,
    reviewedAt: undefined,
    reviewedBy: undefined,
    rejectionReason: undefined,
    documents: uploadedDocs,
    history: [
      ...prevHistory,
      {
        status: 'pending',
        notes: payload.submittedNotes || 'Submitted for Nivaas document review',
        at: now,
      },
    ],
  };

  await property.save();
  return property;
}

export async function listMyVerificationSubmissions(userId: string) {
  return Property.find({ owner: userId })
    .select('title slug location price status reraNumber nivaasVerification createdAt')
    .sort({ updatedAt: -1 })
    .lean();
}

export async function listAdminVerificationQueue(params: {
  status?: string;
  page: number;
  limit: number;
}) {
  const filter: Record<string, unknown> = {};
  if (params.status) {
    filter['nivaasVerification.status'] = params.status;
  } else {
    filter['nivaasVerification.status'] = { $in: ['pending', 'verified', 'rejected'] };
  }

  const skip = (params.page - 1) * params.limit;
  const [properties, total] = await Promise.all([
    Property.find(filter)
      .populate('owner', 'name email phone role agencyName reraId')
      .select(
        'title slug location price propertyType purpose status reraNumber nivaasVerification owner createdAt'
      )
      .sort({ 'nivaasVerification.submittedAt': -1, updatedAt: -1 })
      .skip(skip)
      .limit(params.limit)
      .lean(),
    Property.countDocuments(filter),
  ]);

  return {
    properties,
    meta: {
      page: params.page,
      limit: params.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / params.limit)),
    },
  };
}

export async function reviewPropertyVerification(
  propertyId: string,
  adminUser: IUser,
  payload: {
    decision: 'verified' | 'rejected';
    rejectionReason?: string;
  }
) {
  if (!mongoose.Types.ObjectId.isValid(propertyId)) {
    throw new AppError('Invalid property ID.', 400, 'INVALID_ID');
  }

  if (payload.decision === 'rejected' && !payload.rejectionReason?.trim()) {
    throw new AppError(
      'Please provide a rejection reason when rejecting verification.',
      400,
      'REJECTION_REASON_REQUIRED'
    );
  }

  const property = await Property.findById(propertyId).populate(
    'owner',
    'name email notificationPreferences'
  );
  if (!property) {
    throw new AppError('Property not found.', 404, 'PROPERTY_NOT_FOUND');
  }

  const now = new Date();
  const prev = property.nivaasVerification;
  const history = prev?.history ?? [];

  property.nivaasVerification = {
    status: payload.decision,
    ownershipType: prev?.ownershipType,
    submittedNotes: prev?.submittedNotes,
    submittedAt: prev?.submittedAt,
    reviewedAt: now,
    reviewedBy: adminUser._id,
    rejectionReason:
      payload.decision === 'rejected' ? payload.rejectionReason?.trim() : undefined,
    documents: prev?.documents ?? [],
    history: [
      ...history,
      {
        status: payload.decision,
        reviewedBy: adminUser._id,
        notes:
          payload.decision === 'rejected'
            ? payload.rejectionReason?.trim()
            : 'Approved after Nivaas document review',
        at: now,
      },
    ],
  };

  await property.save();

  const ownerDoc = property.owner as unknown as {
    _id: mongoose.Types.ObjectId;
    name: string;
    email: string;
    notificationPreferences?: {
      emailAlerts?: boolean;
      verificationUpdates?: boolean;
    };
  };

  if (ownerDoc?._id) {
    const isApproved = payload.decision === 'verified';
    if (ownerDoc.notificationPreferences?.verificationUpdates !== false) {
      await createNotification({
        userId: ownerDoc._id,
        type: 'verification_updated',
        title: isApproved
          ? 'Property Nivaas Verification Approved'
          : 'Property Verification Rejected',
        message: isApproved
          ? `"${property.title}" now displays the Nivaas Verified badge.`
          : `"${property.title}" verification needs attention: ${payload.rejectionReason}`,
        link: '/my-listings',
        metadata: {
          propertyId: property._id.toString(),
          decision: payload.decision,
        },
      });
    }

    if (
      ownerDoc.email &&
      ownerDoc.notificationPreferences?.emailAlerts !== false &&
      ownerDoc.notificationPreferences?.verificationUpdates !== false
    ) {
      sendVerificationStatusEmail({
        to: ownerDoc.email,
        ownerName: ownerDoc.name,
        propertyTitle: property.title,
        verificationStatus: payload.decision,
        rejectionReason: payload.rejectionReason,
      }).catch(() => undefined);
    }
  }

  return property;
}
