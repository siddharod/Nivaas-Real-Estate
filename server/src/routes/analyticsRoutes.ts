import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { getPriceIntelligence } from '../services/analyticsService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

const querySchema = z.object({
  city: z.string().trim().optional(),
  locality: z.string().trim().optional(),
  purpose: z.enum(['sale', 'rent']).optional(),
  propertyType: z.enum(['apartment', 'villa', 'plot', 'commercial']).optional(),
  fromDate: z.string().trim().optional(),
  toDate: z.string().trim().optional(),
});

router.get(
  '/price-intelligence',
  asyncHandler(async (req: Request, res: Response) => {
    const parsed = querySchema.parse(req.query);
    const data = await getPriceIntelligence(parsed);
    sendSuccess(res, data);
  })
);

export default router;
