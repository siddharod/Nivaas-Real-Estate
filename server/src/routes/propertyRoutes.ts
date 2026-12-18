import { Router } from 'express';
import {
  createProperty,
  deleteProperty,
  fetchHomeFeed,
  fetchMyListings,
  fetchNearbyAmenities,
  fetchPropertyDetail,
  listProperties,
  reportProperty,
  updateProperty,
} from '../controllers/propertyController.js';
import {
  authenticate,
  authorizeRoles,
  optionalAuth,
} from '../middleware/auth.js';
import { propertyImageUpload } from '../middleware/upload.js';

const router = Router();

router.get('/home-feed', fetchHomeFeed);
router.get(
  '/my-listings',
  authenticate,
  authorizeRoles('seller', 'agent', 'admin'),
  fetchMyListings
);
router.get('/', listProperties);
router.get('/:id/amenities', fetchNearbyAmenities);
router.get('/:id', optionalAuth, fetchPropertyDetail);

router.post(
  '/',
  authenticate,
  authorizeRoles('seller', 'agent', 'admin'),
  propertyImageUpload.array('images', 4),
  createProperty
);

router.patch(
  '/:id',
  authenticate,
  authorizeRoles('seller', 'agent', 'admin'),
  propertyImageUpload.array('images', 4),
  updateProperty
);

router.delete(
  '/:id',
  authenticate,
  authorizeRoles('seller', 'agent', 'admin'),
  deleteProperty
);

router.post('/:id/report', optionalAuth, reportProperty);

export default router;
