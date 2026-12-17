import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { validateRequest } from '../middleware/validate.js';
import { ContactInquiry, NewsletterSubscriber } from '../models/PublicInquiry.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

const newsletterSchema = z.object({
  email: z.string().trim().email('Enter a valid email address').toLowerCase(),
});

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  phone: z.string().trim().max(20).optional(),
  subject: z.string().trim().min(3).max(160),
  message: z.string().trim().min(10).max(2000),
});

router.post(
  '/newsletter',
  validateRequest({ body: newsletterSchema }),
  asyncHandler(async (req: Request, res: Response) => {
    const { email } = req.body as z.infer<typeof newsletterSchema>;
    await NewsletterSubscriber.findOneAndUpdate(
      { email },
      { email, isActive: true },
      { upsert: true, new: true }
    );
    sendSuccess(res, null, {
      statusCode: 201,
      message: 'Subscribed to Nivaas market insights.',
    });
  })
);

router.post(
  '/contact',
  validateRequest({ body: contactSchema }),
  asyncHandler(async (req: Request, res: Response) => {
    const body = req.body as z.infer<typeof contactSchema>;
    const inquiry = await ContactInquiry.create(body);
    sendSuccess(
      res,
      { inquiryId: inquiry._id.toString() },
      {
        statusCode: 201,
        message: 'Thank you for reaching out. Our advisory desk will respond shortly.',
      }
    );
  })
);

export default router;
