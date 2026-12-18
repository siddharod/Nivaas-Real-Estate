import { Router, type Response } from 'express';
import { z } from 'zod';
import { authenticate, type AuthenticatedRequest } from '../middleware/auth.js';
import { messageRateLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validate.js';
import {
  getConversationMessages,
  listUserConversations,
  sendMessageInConversation,
  startOrGetConversation,
} from '../services/messageService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.use(authenticate);

const startConversationSchema = z.object({
  propertyId: z.string().min(1, 'Property ID is required'),
});

const sendMessageSchema = z.object({
  body: z.string().trim().min(1, 'Message cannot be empty').max(2000),
  clientMessageId: z.string().trim().max(80).optional(),
});

router.get(
  '/conversations',
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const conversations = await listUserConversations(req.user!._id.toString());
    sendSuccess(res, { conversations });
  })
);

router.post(
  '/conversations',
  validateRequest({ body: startConversationSchema }),
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { propertyId } = req.body as z.infer<typeof startConversationSchema>;
    const conversation = await startOrGetConversation(propertyId, req.user!);
    sendSuccess(res, { conversation }, { statusCode: 201 });
  })
);

router.get(
  '/conversations/:id/messages',
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit || 50)));
    const data = await getConversationMessages(
      String(req.params.id),
      req.user!,
      page,
      limit
    );
    sendSuccess(
      res,
      { conversation: data.conversation, messages: data.messages },
      { meta: data.meta }
    );
  })
);

router.post(
  '/conversations/:id/messages',
  messageRateLimiter,
  validateRequest({ body: sendMessageSchema }),
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { body, clientMessageId } = req.body as z.infer<typeof sendMessageSchema>;
    const message = await sendMessageInConversation(
      String(req.params.id),
      req.user!,
      body,
      clientMessageId
    );
    sendSuccess(res, { message }, { statusCode: 201 });
  })
);

export default router;
