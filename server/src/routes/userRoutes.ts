import { Router } from 'express';
import {
  changePassword,
  getDashboardSummary,
  getRecentlyViewedList,
  updateProfile,
} from '../controllers/userController.js';
import { authenticate } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import {
  updatePasswordSchema,
  updateProfileSchema,
} from '../validators/authValidators.js';

const router = Router();

router.use(authenticate);

router.get('/dashboard', getDashboardSummary);
router.get('/recently-viewed', getRecentlyViewedList);
router.patch('/profile', validateRequest({ body: updateProfileSchema }), updateProfile);
router.patch('/password', validateRequest({ body: updatePasswordSchema }), changePassword);

export default router;
