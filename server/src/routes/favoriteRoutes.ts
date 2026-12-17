import { Router, type Response } from 'express';
import mongoose from 'mongoose';
import { authenticate, type AuthenticatedRequest } from '../middleware/auth.js';
import { Favorite } from '../models/Favorite.js';
import { Property } from '../models/Property.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.use(authenticate);

router.get(
  '/',
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const favorites = await Favorite.find({ user: req.user!._id })
      .populate({
        path: 'property',
        populate: { path: 'owner', select: 'name role agencyName isVerified' },
      })
      .sort({ createdAt: -1 })
      .lean();

    const properties = favorites
      .map((fav) => fav.property)
      .filter((prop) => Boolean(prop));

    sendSuccess(res, { properties });
  })
);

router.get(
  '/ids',
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const favorites = await Favorite.find({ user: req.user!._id })
      .select('property')
      .lean();
    sendSuccess(res, {
      propertyIds: favorites.map((f) => f.property.toString()),
    });
  })
);

router.post(
  '/:propertyId/toggle',
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const propertyId = String(req.params.propertyId);
    if (!mongoose.Types.ObjectId.isValid(propertyId)) {
      throw new AppError('Invalid property identifier.', 400, 'INVALID_ID');
    }

    const existing = await Favorite.findOne({
      user: req.user!._id,
      property: propertyId,
    });

    if (existing) {
      await existing.deleteOne();
      sendSuccess(res, { isSaved: false }, { message: 'Removed from saved properties.' });
      return;
    }

    const propertyExists = await Property.exists({ _id: propertyId, status: 'active' });
    if (!propertyExists) {
      throw new AppError('Property not found.', 404, 'PROPERTY_NOT_FOUND');
    }

    await Favorite.create({ user: req.user!._id, property: propertyId });
    sendSuccess(
      res,
      { isSaved: true },
      { statusCode: 201, message: 'Property saved to your shortlist.' }
    );
  })
);

router.delete(
  '/:propertyId',
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const propertyId = String(req.params.propertyId);
    if (!mongoose.Types.ObjectId.isValid(propertyId)) {
      throw new AppError('Invalid property identifier.', 400, 'INVALID_ID');
    }
    await Favorite.deleteOne({ user: req.user!._id, property: propertyId });
    sendSuccess(res, { isSaved: false }, { message: 'Removed from saved properties.' });
  })
);

export default router;
