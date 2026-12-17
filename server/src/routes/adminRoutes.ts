import { Router } from 'express';
import {
  adminListAppointments,
  adminListProperties,
  adminListReports,
  adminListUsers,
  adminModerateProperty,
  adminOverview,
  adminResolveReport,
  adminUpdateAppointment,
  adminUpdateUser,
} from '../controllers/adminController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = Router();

router.use(authenticate, authorizeRoles('admin'));

router.get('/overview', adminOverview);
router.get('/users', adminListUsers);
router.patch('/users/:id', adminUpdateUser);
router.get('/properties', adminListProperties);
router.patch('/properties/:id', adminModerateProperty);
router.get('/appointments', adminListAppointments);
router.patch('/appointments/:id', adminUpdateAppointment);
router.get('/reports', adminListReports);
router.patch('/reports/:id', adminResolveReport);

export default router;
