import { Router, type Response } from 'express';
import { z } from 'zod';
import { authenticate, type AuthenticatedRequest } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import {
  listUserNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  updateNotificationPreferences,
} from '../services/notificationService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.use(authenticate);

const preferencesSchema = z.object({
  emailAlerts: z.boolean().optional(),
  appointmentUpdates: z.boolean().optional(),
  messageAlerts: z.boolean().optional(),
  verificationUpdates: z.boolean().optional(),
  savedSearchAlerts: z.boolean().optional(),
});

router.get(
  '/',
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit || 20)));
    const data = await listUserNotifications(req.user!._id.toString(), page, limit);
    sendSuccess(
      res,
      { notifications: data.notifications, unreadCount: data.unreadCount },
      { meta: data.meta }
    );
  })
);

router.patch(
  '/read-all',
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const modifiedCount = await markAllNotificationsRead(req.user!._id.toString());
    sendSuccess(res, { modifiedCount }, { message: 'All notifications marked as read.' });
  })
);

router.patch(
  '/preferences',
  validateRequest({ body: preferencesSchema }),
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const prefs = await updateNotificationPreferences(
      req.user!._id.toString(),
      req.body as z.infer<typeof preferencesSchema>
    );
    sendSuccess(
      res,
      { notificationPreferences: prefs },
      { message: 'Notification preferences saved.' }
    );
  })
);

router.patch(
  '/:id/read',
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const notification = await markNotificationRead(
      String(req.params.id),
      req.user!._id.toString()
    );
    sendSuccess(res, { notification });
  })
);

export default router;
