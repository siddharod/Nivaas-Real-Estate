import { Router, type Response } from 'express';
import { z } from 'zod';
import { authenticate, type AuthenticatedRequest } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import {
  createSavedSearch,
  deleteSavedSearch,
  listSavedSearches,
  updateSavedSearch,
} from '../services/savedSearchService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.use(authenticate);

const filtersSchema = z.object({
  q: z.string().trim().max(120).optional(),
  city: z.string().trim().max(80).optional(),
  locality: z.string().trim().max(80).optional(),
  purpose: z.enum(['sale', 'rent']).optional(),
  propertyType: z.enum(['apartment', 'villa', 'plot', 'commercial']).optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().positive().optional(),
  bhk: z.coerce.number().int().min(0).max(20).optional(),
  minCarpetArea: z.coerce.number().positive().optional(),
  furnishing: z.enum(['unfurnished', 'semi-furnished', 'fully-furnished']).optional(),
  possessionStatus: z.enum(['ready_to_move', 'under_construction']).optional(),
  amenities: z.array(z.string().trim().min(1)).max(20).optional(),
});

const createSavedSearchSchema = z.object({
  name: z.string().trim().min(2, 'Search name is required').max(80),
  filters: filtersSchema,
  notificationsEnabled: z.boolean().optional().default(true),
  emailAlertsEnabled: z.boolean().optional().default(true),
});

const updateSavedSearchSchema = createSavedSearchSchema.partial();

router.get(
  '/',
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const searches = await listSavedSearches(req.user!._id.toString());
    sendSuccess(res, { savedSearches: searches });
  })
);

router.post(
  '/',
  validateRequest({ body: createSavedSearchSchema }),
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const savedSearch = await createSavedSearch(
      req.user!._id.toString(),
      req.body as z.infer<typeof createSavedSearchSchema>
    );
    sendSuccess(
      res,
      { savedSearch },
      { statusCode: 201, message: 'Search saved with smart alerts.' }
    );
  })
);

router.patch(
  '/:id',
  validateRequest({ body: updateSavedSearchSchema }),
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const savedSearch = await updateSavedSearch(
      String(req.params.id),
      req.user!._id.toString(),
      req.body as z.infer<typeof updateSavedSearchSchema>
    );
    sendSuccess(res, { savedSearch }, { message: 'Saved search updated.' });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    await deleteSavedSearch(String(req.params.id), req.user!._id.toString());
    sendSuccess(res, null, { message: 'Saved search deleted.' });
  })
);

export default router;
