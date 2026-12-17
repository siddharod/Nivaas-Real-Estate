import { z } from 'zod';

export const VIEWING_TIME_SLOTS = ['10:00', '11:30', '14:00', '16:00', '17:30'] as const;

const indianPhoneRegex = /^(\+91[\-\s]?)?[6-9]\d{9}$/;

export const createAppointmentSchema = z.object({
  propertyId: z.string().min(1, 'Property ID is required'),
  scheduledDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  timeSlot: z.enum(VIEWING_TIME_SLOTS),
  notes: z.string().trim().max(500).optional(),
  guestName: z.string().trim().min(2).max(80).optional(),
  guestEmail: z.string().trim().email().toLowerCase().optional(),
  guestPhone: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || indianPhoneRegex.test(val), {
      message: 'Please enter a valid 10-digit Indian mobile number',
    }),
});

export const updateAppointmentStatusSchema = z.object({
  status: z.enum(['confirmed', 'cancelled']),
  cancellationReason: z.string().trim().max(300).optional(),
});

export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;
export type UpdateAppointmentStatusInput = z.infer<typeof updateAppointmentStatusSchema>;
