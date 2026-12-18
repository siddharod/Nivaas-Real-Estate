import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validate.js';
import { runAiPropertyDiscovery } from '../services/aiService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

const aiSearchSchema = z.object({
  query: z.string().trim().min(5, 'Describe what kind of property you are looking for').max(500),
  includeExternal: z.boolean().optional().default(false),
});

router.get('/status', (_req: Request, res: Response) => {
  sendSuccess(res, {
    enabled: env.ENABLE_AI_HUB,
    providers: {
      llmConfigured: Boolean(env.GEMINI_API_KEY),
      firecrawlConfigured: Boolean(env.FIRECRAWL_API_KEY),
    },
  });
});

router.post(
  '/search',
  aiRateLimiter,
  validateRequest({ body: aiSearchSchema }),
  asyncHandler(async (req: Request, res: Response) => {
    const body = req.body as z.infer<typeof aiSearchSchema>;
    const result = await runAiPropertyDiscovery(body);
    sendSuccess(res, result);
  })
);

export default router;
