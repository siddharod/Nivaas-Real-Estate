import type { Request, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.js';
import {
  bookAppointment,
  changeAppointmentStatus,
  getAvailableSlots,
  getUserAppointments,
} from '../services/appointmentService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  createAppointmentSchema,
  updateAppointmentStatusSchema,
} from '../validators/appointmentValidators.js';

export const fetchAvailableSlots = asyncHandler(async (req: Request, res: Response) => {
  const propertyId = String(req.params.propertyId);
  const date = String(req.query.date || '');
  const slots = await getAvailableSlots(propertyId, date);
  sendSuccess(res, { slots });
});

export const createAppointment = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const parsed = createAppointmentSchema.parse(req.body);
    const appointment = await bookAppointment(parsed, req.user);
    sendSuccess(
      res,
      { appointment },
      { statusCode: 201, message: 'Viewing appointment requested successfully.' }
    );
  }
);

export const listMyAppointments = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
    }
    const appointments = await getUserAppointments(req.user);
    sendSuccess(res, appointments);
  }
);

export const updateAppointmentStatus = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
    }
    const parsed = updateAppointmentStatusSchema.parse(req.body);
    const appointment = await changeAppointmentStatus(String(req.params.id), req.user, parsed);
    sendSuccess(
      res,
      { appointment },
      { message: `Appointment ${parsed.status} successfully.` }
    );
  }
);
