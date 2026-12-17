import { Router } from 'express';
import {
  createAppointment,
  fetchAvailableSlots,
  listMyAppointments,
  updateAppointmentStatus,
} from '../controllers/appointmentController.js';
import { authenticate, optionalAuth } from '../middleware/auth.js';

const router = Router();

router.get('/slots/:propertyId', fetchAvailableSlots);
router.post('/', optionalAuth, createAppointment);
router.get('/mine', authenticate, listMyAppointments);
router.patch('/:id/status', authenticate, updateAppointmentStatus);

export default router;
