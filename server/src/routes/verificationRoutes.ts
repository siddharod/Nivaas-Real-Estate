import { Router, type Response } from 'express';
import { z } from 'zod';
import {
  authenticate,
  authorizeRoles,
  type AuthenticatedRequest,
} from '../middleware/auth.js';
import { verificationDocUpload } from '../middleware/upload.js';
import {
  listMyVerificationSubmissions,
  submitPropertyVerification,
} from '../services/verificationService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.use(authenticate, authorizeRoles('seller', 'agent', 'admin'));

const submitVerificationSchema = z.object({
  ownershipType: z.enum(['owner', 'authorized_agent', 'builder']),
  submittedNotes: z.string().trim().max(500).optional(),
});

router.get(
  '/my-submissions',
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const submissions = await listMyVerificationSubmissions(req.user!._id.toString());
    sendSuccess(res, { submissions });
  })
);

router.post(
  '/:propertyId',
  verificationDocUpload.array('documents', 3),
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const parsed = submitVerificationSchema.parse(req.body);
    const files = (req.files as Express.Multer.File[]) ?? [];
    const property = await submitPropertyVerification(
      String(req.params.propertyId),
      req.user!,
      parsed,
      files
    );
    sendSuccess(
      res,
      { property },
      {
        statusCode: 201,
        message: 'Verification documents submitted for admin review.',
      }
    );
  })
);

export default router;
