import mongoose from 'mongoose';
import { Appointment } from '../models/Appointment.js';
import { Property, type PropertyStatus } from '../models/Property.js';
import { Report, type ReportStatus } from '../models/Report.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import type { UserRole } from '../utils/tokenUtils.js';
import { sendListingStatusEmail } from './emailService.js';

export async function getAdminOverview() {
  const [
    totalUsers,
    totalProperties,
    totalAppointments,
    activeListings,
    pendingListings,
    reportedListings,
    pendingVerifications,
    usersByRole,
    propertiesByCity,
    appointmentsByStatus,
  ] = await Promise.all([
    User.countDocuments(),
    Property.countDocuments(),
    Appointment.countDocuments(),
    Property.countDocuments({ status: 'active' }),
    Property.countDocuments({ status: 'pending' }),
    Report.countDocuments({ status: { $in: ['open', 'under_review'] } }),
    Property.countDocuments({ 'nivaasVerification.status': 'pending' }),
    User.aggregate<{ _id: string; count: number }>([
      { $group: { _id: '$role', count: { $sum: 1 } } },
    ]),
    Property.aggregate<{ _id: string; count: number }>([
      { $group: { _id: '$location.city', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]),
    Appointment.aggregate<{ _id: string; count: number }>([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  return {
    metrics: {
      totalUsers,
      totalProperties,
      totalAppointments,
      activeListings,
      pendingListings,
      reportedListings,
      pendingVerifications,
    },
    charts: {
      usersByRole: usersByRole.map((r) => ({ role: r._id, count: r.count })),
      propertiesByCity: propertiesByCity.map((c) => ({ city: c._id, count: c.count })),
      appointmentsByStatus: appointmentsByStatus.map((a) => ({
        status: a._id,
        count: a.count,
      })),
    },
  };
}

export async function listUsersAdmin(params: {
  q?: string;
  role?: string;
  page: number;
  limit: number;
}) {
  const filter: Record<string, unknown> = {};
  if (params.role) filter.role = params.role;
  if (params.q) {
    const regex = new RegExp(params.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { city: regex }];
  }

  const skip = (params.page - 1) * params.limit;
  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(params.limit).lean(),
    User.countDocuments(filter),
  ]);

  return {
    users: users.map((u) => ({
      id: u._id.toString(),
      name: u.name,
      email: u.email,
      phone: u.phone ?? '',
      role: u.role,
      city: u.city ?? '',
      agencyName: u.agencyName ?? '',
      reraId: u.reraId ?? '',
      isVerified: u.isVerified,
      isActive: u.isActive,
      createdAt: u.createdAt,
    })),
    meta: {
      page: params.page,
      limit: params.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / params.limit)),
    },
  };
}

export async function updateUserAdmin(
  targetUserId: string,
  adminId: string,
  payload: { role?: UserRole; isActive?: boolean; isVerified?: boolean }
) {
  if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
    throw new AppError('Invalid user ID.', 400, 'INVALID_ID');
  }

  if (targetUserId === adminId && (payload.isActive === false || (payload.role && payload.role !== 'admin'))) {
    throw new AppError(
      'Administrators cannot suspend or demote their own account.',
      400,
      'SELF_MODERATION_BLOCKED'
    );
  }

  const user = await User.findById(targetUserId);
  if (!user) {
    throw new AppError('User not found.', 404, 'USER_NOT_FOUND');
  }

  if (payload.role !== undefined) user.role = payload.role;
  if (payload.isActive !== undefined) user.isActive = payload.isActive;
  if (payload.isVerified !== undefined) user.isVerified = payload.isVerified;
  await user.save();

  return user.toPublicJSON();
}

export async function listPropertiesAdmin(params: {
  status?: string;
  q?: string;
  page: number;
  limit: number;
}) {
  const filter: Record<string, unknown> = {};
  if (params.status) filter.status = params.status;
  if (params.q) {
    const regex = new RegExp(params.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: regex }, { 'location.city': regex }, { 'location.locality': regex }];
  }

  const skip = (params.page - 1) * params.limit;
  const [properties, total] = await Promise.all([
    Property.find(filter)
      .populate('owner', 'name email role agencyName')
      .sort({ createdAt: -1 })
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

export async function moderatePropertyAdmin(
  propertyId: string,
  payload: { status?: PropertyStatus; isFeatured?: boolean; moderationNotes?: string }
) {
  if (!mongoose.Types.ObjectId.isValid(propertyId)) {
    throw new AppError('Invalid property ID.', 400, 'INVALID_ID');
  }

  const property = await Property.findById(propertyId).populate('owner', 'name email');
  if (!property) {
    throw new AppError('Property not found.', 404, 'PROPERTY_NOT_FOUND');
  }

  const prevStatus = property.status;
  if (payload.status !== undefined) property.status = payload.status;
  if (payload.isFeatured !== undefined) property.isFeatured = payload.isFeatured;
  if (payload.moderationNotes !== undefined) property.moderationNotes = payload.moderationNotes;

  await property.save();

  const ownerDoc = property.owner as unknown as { name: string; email: string };
  if (payload.status && payload.status !== prevStatus && ownerDoc?.email) {
    sendListingStatusEmail({
      to: ownerDoc.email,
      ownerName: ownerDoc.name,
      propertyTitle: property.title,
      status: payload.status,
      moderationNotes: payload.moderationNotes,
    }).catch(() => undefined);
  }

  return property;
}

export async function listAppointmentsAdmin(params: {
  status?: string;
  page: number;
  limit: number;
}) {
  const filter: Record<string, unknown> = {};
  if (params.status) filter.status = params.status;

  const skip = (params.page - 1) * params.limit;
  const [appointments, total] = await Promise.all([
    Appointment.find(filter)
      .populate('property', 'title location price purpose')
      .populate('owner', 'name email')
      .populate('requester', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(params.limit)
      .lean(),
    Appointment.countDocuments(filter),
  ]);

  return {
    appointments,
    meta: {
      page: params.page,
      limit: params.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / params.limit)),
    },
  };
}

export async function listReportsAdmin(params: {
  status?: string;
  page: number;
  limit: number;
}) {
  const filter: Record<string, unknown> = {};
  if (params.status) filter.status = params.status;

  const skip = (params.page - 1) * params.limit;
  const [reports, total] = await Promise.all([
    Report.find(filter)
      .populate('property', 'title slug status location price')
      .populate('reporter', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(params.limit)
      .lean(),
    Report.countDocuments(filter),
  ]);

  return {
    reports,
    meta: {
      page: params.page,
      limit: params.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / params.limit)),
    },
  };
}

export async function resolveReportAdmin(
  reportId: string,
  adminId: string,
  payload: { status: ReportStatus; adminNotes?: string; archiveProperty?: boolean }
) {
  if (!mongoose.Types.ObjectId.isValid(reportId)) {
    throw new AppError('Invalid report ID.', 400, 'INVALID_ID');
  }

  const report = await Report.findById(reportId);
  if (!report) {
    throw new AppError('Report not found.', 404, 'REPORT_NOT_FOUND');
  }

  report.status = payload.status;
  report.adminNotes = payload.adminNotes;
  report.resolvedBy = new mongoose.Types.ObjectId(adminId);
  await report.save();

  if (payload.archiveProperty && report.property) {
    await Property.findByIdAndUpdate(report.property, {
      status: 'archived',
      moderationNotes: payload.adminNotes || 'Archived following report review.',
    });
  }

  return report;
}
