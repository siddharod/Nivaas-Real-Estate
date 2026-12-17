import { Router, type Request, type Response } from 'express';
import mongoose from 'mongoose';
import { Property } from '../models/Property.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (req: Request, res: Response) => {
    const rawIds = String(req.query.ids || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (rawIds.length === 0) {
      sendSuccess(res, { properties: [], highlights: null });
      return;
    }

    if (rawIds.length > 3) {
      throw new AppError(
        'You can compare up to 3 properties at a time.',
        400,
        'MAX_COMPARE_EXCEEDED'
      );
    }

    const validIds = rawIds.filter((id) => mongoose.Types.ObjectId.isValid(id));
    if (validIds.length !== rawIds.length) {
      throw new AppError('One or more property IDs are invalid.', 400, 'INVALID_ID');
    }

    const properties = await Property.find({
      _id: { $in: validIds },
      status: 'active',
    })
      .populate('owner', 'name role agencyName isVerified')
      .lean();

    // Preserve requested order
    const ordered = validIds
      .map((id) => properties.find((p) => p._id.toString() === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));

    if (ordered.length === 0) {
      sendSuccess(res, { properties: [], highlights: null });
      return;
    }

    const lowestPriceId = ordered.reduce((min, cur) =>
      cur.price < min.price ? cur : min
    )._id.toString();

    const largestAreaId = ordered.reduce((max, cur) =>
      cur.specs.carpetArea > max.specs.carpetArea ? cur : max
    )._id.toString();

    const bestValuePerSqFtId = ordered.reduce((best, cur) =>
      cur.pricePerSqFt < best.pricePerSqFt ? cur : best
    )._id.toString();

    const allAmenities = Array.from(
      new Set(ordered.flatMap((p) => p.amenities ?? []))
    ).sort();

    sendSuccess(res, {
      properties: ordered,
      highlights: {
        lowestPriceId,
        largestAreaId,
        bestValuePerSqFtId,
        allAmenities,
      },
    });
  })
);

export default router;
