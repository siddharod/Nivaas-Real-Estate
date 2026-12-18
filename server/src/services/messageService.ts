import mongoose from 'mongoose';
import { Conversation } from '../models/Conversation.js';
import { Message } from '../models/Message.js';
import { Property } from '../models/Property.js';
import type { IUser } from '../models/User.js';
import { emitToConversation, emitToUser, isUserOnline } from '../socket.js';
import { AppError } from '../utils/AppError.js';
import { createNotification } from './notificationService.js';

export async function startOrGetConversation(propertyId: string, buyer: IUser) {
  if (!mongoose.Types.ObjectId.isValid(propertyId)) {
    throw new AppError('Invalid property ID.', 400, 'INVALID_ID');
  }

  const property = await Property.findById(propertyId).select('title slug owner status images location price');
  if (!property || property.status !== 'active') {
    throw new AppError('Property is unavailable for messaging.', 404, 'PROPERTY_NOT_FOUND');
  }

  if (property.owner.toString() === buyer._id.toString()) {
    throw new AppError(
      'You cannot start a buyer conversation on your own listing.',
      400,
      'SELF_CONVERSATION_NOT_ALLOWED'
    );
  }

  let conversation = await Conversation.findOne({
    property: property._id,
    buyer: buyer._id,
    seller: property.owner,
  });

  if (!conversation) {
    conversation = await Conversation.create({
      property: property._id,
      buyer: buyer._id,
      seller: property.owner,
      participants: [buyer._id, property.owner],
      unreadCountByUser: new Map([
        [buyer._id.toString(), 0],
        [property.owner.toString(), 0],
      ]),
    });
  }

  return conversation.populate([
    { path: 'property', select: 'title slug location price purpose images' },
    { path: 'buyer', select: 'name role city agencyName' },
    { path: 'seller', select: 'name role city agencyName reraId' },
  ]);
}

export async function listUserConversations(userId: string) {
  const conversations = await Conversation.find({ participants: userId })
    .populate('property', 'title slug location price purpose images')
    .populate('buyer', 'name role city agencyName')
    .populate('seller', 'name role city agencyName reraId')
    .sort({ lastMessageAt: -1 })
    .lean();

  return conversations.map((conv) => {
    const buyerObj = conv.buyer as unknown as { _id: mongoose.Types.ObjectId };
    const sellerObj = conv.seller as unknown as { _id: mongoose.Types.ObjectId };
    const peerId =
      buyerObj._id.toString() === userId
        ? sellerObj._id.toString()
        : buyerObj._id.toString();

    const unreadMap = conv.unreadCountByUser as unknown as Record<string, number> | undefined;
    const unreadCount = unreadMap?.[userId] ?? 0;

    return {
      ...conv,
      unreadCount,
      peerOnline: isUserOnline(peerId),
    };
  });
}

export async function getConversationMessages(
  conversationId: string,
  user: IUser,
  page = 1,
  limit = 50
) {
  if (!mongoose.Types.ObjectId.isValid(conversationId)) {
    throw new AppError('Invalid conversation ID.', 400, 'INVALID_ID');
  }

  const conversation = await Conversation.findById(conversationId)
    .populate('property', 'title slug location price purpose images')
    .populate('buyer', 'name role city agencyName')
    .populate('seller', 'name role city agencyName reraId');

  if (!conversation) {
    throw new AppError('Conversation not found.', 404, 'CONVERSATION_NOT_FOUND');
  }

  const userId = user._id.toString();
  const isParticipant = conversation.participants.some(
    (p) => p.toString() === userId
  );

  if (!isParticipant) {
    throw new AppError(
      'You do not have permission to view this conversation.',
      403,
      'FORBIDDEN'
    );
  }

  // Mark incoming messages as read
  const now = new Date();
  const readResult = await Message.updateMany(
    {
      conversation: conversation._id,
      sender: { $ne: user._id },
      readBy: { $ne: user._id },
    },
    {
      $addToSet: { readBy: user._id },
      $set: { readAt: now },
    }
  );

  conversation.unreadCountByUser.set(userId, 0);
  await conversation.save();

  if (readResult.modifiedCount > 0) {
    emitToConversation(conversationId, 'message:read', {
      conversationId,
      readByUserId: userId,
      readAt: now.toISOString(),
    });
  }

  const skip = (page - 1) * limit;
  const [messages, total] = await Promise.all([
    Message.find({ conversation: conversation._id })
      .sort({ createdAt: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Message.countDocuments({ conversation: conversation._id }),
  ]);

  const peerId =
    (conversation.buyer as unknown as { _id: mongoose.Types.ObjectId })._id.toString() ===
    userId
      ? (conversation.seller as unknown as { _id: mongoose.Types.ObjectId })._id.toString()
      : (conversation.buyer as unknown as { _id: mongoose.Types.ObjectId })._id.toString();

  return {
    conversation: {
      ...conversation.toObject(),
      peerOnline: isUserOnline(peerId),
    },
    messages,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function sendMessageInConversation(
  conversationId: string,
  sender: IUser,
  body: string,
  clientMessageId?: string
) {
  if (!mongoose.Types.ObjectId.isValid(conversationId)) {
    throw new AppError('Invalid conversation ID.', 400, 'INVALID_ID');
  }

  const conversation = await Conversation.findById(conversationId).populate(
    'property',
    'title slug'
  );
  if (!conversation) {
    throw new AppError('Conversation not found.', 404, 'CONVERSATION_NOT_FOUND');
  }

  const senderId = sender._id.toString();
  const isParticipant = conversation.participants.some(
    (p) => p.toString() === senderId
  );

  if (!isParticipant) {
    throw new AppError(
      'You are not a participant in this conversation.',
      403,
      'FORBIDDEN'
    );
  }

  // Idempotent duplicate delivery protection
  if (clientMessageId) {
    const existingMsg = await Message.findOne({
      conversation: conversation._id,
      sender: sender._id,
      clientMessageId,
    }).lean();
    if (existingMsg) {
      return existingMsg;
    }
  }

  const recipientId = conversation.participants
    .find((p) => p.toString() !== senderId)!
    .toString();

  const message = await Message.create({
    conversation: conversation._id,
    sender: sender._id,
    body,
    clientMessageId,
    readBy: [sender._id],
  });

  const currentUnread = conversation.unreadCountByUser.get(recipientId) ?? 0;
  conversation.unreadCountByUser.set(recipientId, currentUnread + 1);
  conversation.lastMessageText = body.slice(0, 200);
  conversation.lastMessageSender = sender._id;
  conversation.lastMessageAt = new Date();
  await conversation.save();

  const msgObj = message.toObject();
  emitToConversation(conversationId, 'message:new', {
    conversationId,
    message: msgObj,
  });
  emitToUser(recipientId, 'message:new', {
    conversationId,
    message: msgObj,
  });

  const propDoc = conversation.property as unknown as { title?: string };
  await createNotification({
    userId: recipientId,
    type: 'new_message',
    title: `New message from ${sender.name}`,
    message: `${propDoc?.title ? `${propDoc.title}: ` : ''}${body.slice(0, 120)}`,
    link: `/messages?conversation=${conversationId}`,
    metadata: { conversationId, senderId },
  });

  return msgObj;
}
