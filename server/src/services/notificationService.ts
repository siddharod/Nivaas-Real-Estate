import mongoose from 'mongoose';
import {
  Notification,
  type INotification,
  type NotificationType,
} from '../models/Notification.js';
import { User, type INotificationPreferences } from '../models/User.js';
import { emitToUser } from '../socket.js';
import { AppError } from '../utils/AppError.js';

export async function createNotification(params: {
  userId: string | mongoose.Types.ObjectId;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  metadata?: Record<string, unknown>;
}): Promise<INotification> {
  const notification = await Notification.create({
    user: params.userId,
    type: params.type,
    title: params.title,
    message: params.message,
    link: params.link,
    metadata: params.metadata,
  });

  emitToUser(params.userId.toString(), 'notification:new', {
    notification: notification.toObject(),
  });

  return notification;
}

export async function listUserNotifications(
  userId: string,
  page = 1,
  limit = 20
) {
  const skip = (page - 1) * limit;
  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find({ user: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Notification.countDocuments({ user: userId }),
    Notification.countDocuments({ user: userId, isRead: false }),
  ]);

  return {
    notifications,
    unreadCount,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function markNotificationRead(notificationId: string, userId: string) {
  if (!mongoose.Types.ObjectId.isValid(notificationId)) {
    throw new AppError('Invalid notification ID.', 400, 'INVALID_ID');
  }

  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, user: userId },
    { isRead: true },
    { new: true }
  );

  if (!notification) {
    throw new AppError('Notification not found.', 404, 'NOTIFICATION_NOT_FOUND');
  }

  return notification;
}

export async function markAllNotificationsRead(userId: string): Promise<number> {
  const result = await Notification.updateMany(
    { user: userId, isRead: false },
    { isRead: true }
  );
  return result.modifiedCount;
}

export async function updateNotificationPreferences(
  userId: string,
  prefs: Partial<INotificationPreferences>
) {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found.', 404, 'USER_NOT_FOUND');
  }

  user.notificationPreferences = {
    ...(user.notificationPreferences ?? {
      emailAlerts: true,
      appointmentUpdates: true,
      messageAlerts: true,
      verificationUpdates: true,
      savedSearchAlerts: true,
    }),
    ...prefs,
  };
  await user.save();
  return user.notificationPreferences;
}
