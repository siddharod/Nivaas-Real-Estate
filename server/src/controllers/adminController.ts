import type { Request, Response } from 'express';
import { z } from 'zod';
import type { AuthenticatedRequest } from '../middleware/auth.js';
import {
  getAdminOverview,
  listAppointmentsAdmin,
  listPropertiesAdmin,
  listReportsAdmin,
  listUsersAdmin,
  moderatePropertyAdmin,
  resolveReportAdmin,
  updateUserAdmin,
} from '../services/adminService.js';
import { changeAppointmentStatus } from '../services/appointmentService.js';
import {
  listAdminVerificationQueue,
  reviewPropertyVerification,
} from '../services/verificationService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(15),
  q: z.string().trim().optional(),
  role: z.string().trim().optional(),
  status: z.string().trim().optional(),
});

const updateUserSchema = z.object({
  role: z.enum(['buyer', 'seller', 'agent', 'admin']).optional(),
  isActive: z.boolean().optional(),
  isVerified: z.boolean().optional(),
});

const moderatePropertySchema = z.object({
  status: z.enum(['pending', 'active', 'rejected', 'sold', 'rented', 'archived']).optional(),
  isFeatured: z.boolean().optional(),
  moderationNotes: z.string().trim().max(400).optional(),
});

const resolveReportSchema = z.object({
  status: z.enum(['open', 'under_review', 'resolved', 'dismissed']),
  adminNotes: z.string().trim().max(500).optional(),
  archiveProperty: z.boolean().optional(),
});

export const adminOverview = asyncHandler(async (_req: Request, res: Response) => {
  const data = await getAdminOverview();
  sendSuccess(res, data);
});

export const adminListUsers = asyncHandler(async (req: Request, res: Response) => {
  const query = paginationQuerySchema.parse(req.query);
  const { users, meta } = await listUsersAdmin(query);
  sendSuccess(res, { users }, { meta });
});

export const adminUpdateUser = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const body = updateUserSchema.parse(req.body);
    const user = await updateUserAdmin(String(req.params.id), req.user!._id.toString(), body);
    sendSuccess(res, { user }, { message: 'User updated successfully.' });
  }
);

export const adminListProperties = asyncHandler(async (req: Request, res: Response) => {
  const query = paginationQuerySchema.parse(req.query);
  const { properties, meta } = await listPropertiesAdmin(query);
  sendSuccess(res, { properties }, { meta });
});

export const adminModerateProperty = asyncHandler(async (req: Request, res: Response) => {
  const body = moderatePropertySchema.parse(req.body);
  const property = await moderatePropertyAdmin(String(req.params.id), body);
  sendSuccess(res, { property }, { message: 'Property moderation updated.' });
});

export const adminListAppointments = asyncHandler(async (req: Request, res: Response) => {
  const query = paginationQuerySchema.parse(req.query);
  const { appointments, meta } = await listAppointmentsAdmin(query);
  sendSuccess(res, { appointments }, { meta });
});

export const adminUpdateAppointment = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const body = z
      .object({
        status: z.enum(['confirmed', 'cancelled']),
        cancellationReason: z.string().trim().max(300).optional(),
      })
      .parse(req.body);
    const appointment = await changeAppointmentStatus(String(req.params.id), req.user!, body);
    sendSuccess(res, { appointment }, { message: 'Appointment updated.' });
  }
);

export const adminListReports = asyncHandler(async (req: Request, res: Response) => {
  const query = paginationQuerySchema.parse(req.query);
  const { reports, meta } = await listReportsAdmin(query);
  sendSuccess(res, { reports }, { meta });
});

export const adminResolveReport = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const body = resolveReportSchema.parse(req.body);
    const report = await resolveReportAdmin(String(req.params.id), req.user!._id.toString(), body);
    sendSuccess(res, { report }, { message: 'Report status updated.' });
  }
);

export const adminListVerifications = asyncHandler(async (req: Request, res: Response) => {
  const query = paginationQuerySchema.parse(req.query);
  const { properties, meta } = await listAdminVerificationQueue({
    status: query.status,
    page: query.page,
    limit: query.limit,
  });
  sendSuccess(res, { properties }, { meta });
});

export const adminReviewVerification = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const body = z
      .object({
        decision: z.enum(['verified', 'rejected']),
        rejectionReason: z.string().trim().max(500).optional(),
      })
      .parse(req.body);
    const property = await reviewPropertyVerification(
      String(req.params.propertyId),
      req.user!,
      body
    );
    sendSuccess(
      res,
      { property },
      { message: `Property verification ${body.decision}.` }
    );
  }
);
