import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import type { AuthenticatedRequest } from '../middleware/auth.js';
import { Property } from '../models/Property.js';
import { getNearbyAmenities } from '../services/nearbyAmenitiesService.js';
import {
  createPropertyListing,
  deletePropertyListing,
  getHomeFeed,
  getMyListings,
  getPropertyByIdOrSlug,
  reportPropertyListing,
  searchProperties,
  updatePropertyListing,
} from '../services/propertyService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  createPropertySchema,
  propertyQuerySchema,
  reportPropertySchema,
  updatePropertySchema,
} from '../validators/propertyValidators.js';

export const listProperties = asyncHandler(async (req: Request, res: Response) => {
  const parsedQuery = propertyQuerySchema.parse(req.query);
  const { items, meta } = await searchProperties(parsedQuery);
  sendSuccess(res, { properties: items }, { meta });
});

export const fetchHomeFeed = asyncHandler(async (_req: Request, res: Response) => {
  const feed = await getHomeFeed();
  sendSuccess(res, feed);
});

export const fetchPropertyDetail = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const trackView = req.query.trackView !== 'false';
    const data = await getPropertyByIdOrSlug(String(req.params.id), req.user, {
      trackView,
    });
    sendSuccess(res, data);
  }
);

export const fetchNearbyAmenities = asyncHandler(
  async (req: Request, res: Response) => {
    const idOrSlug = String(req.params.id);
    const query = mongoose.Types.ObjectId.isValid(idOrSlug)
      ? { _id: idOrSlug }
      : { slug: idOrSlug.toLowerCase() };
    const property = await Property.findOne(query).select('location.coordinates').lean();
    if (!property) {
      throw new AppError('Property not found.', 404, 'PROPERTY_NOT_FOUND');
    }
    const [lng, lat] = property.location.coordinates.coordinates;
    const radius = Math.min(5000, Math.max(500, Number(req.query.radius || 2000)));
    const data = await getNearbyAmenities(lat, lng, radius);
    sendSuccess(res, data);
  }
);

export const fetchMyListings = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
    }
    const properties = await getMyListings(req.user._id.toString());
    sendSuccess(res, { properties });
  }
);

export const createProperty = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
    }
    const parsed = createPropertySchema.parse(req.body);
    const files = (req.files as Express.Multer.File[]) ?? [];
    const property = await createPropertyListing(req.user, parsed, files);
    sendSuccess(
      res,
      { property },
      { statusCode: 201, message: 'Property listing published.' }
    );
  }
);

export const updateProperty = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
    }
    const parsed = updatePropertySchema.parse(req.body);
    const files = (req.files as Express.Multer.File[]) ?? [];
    const property = await updatePropertyListing(String(req.params.id), req.user, parsed, files);
    sendSuccess(
      res,
      { property },
      { message: 'Property listing updated successfully.' }
    );
  }
);

export const deleteProperty = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
    }
    await deletePropertyListing(String(req.params.id), req.user);
    sendSuccess(res, null, { message: 'Property listing deleted.' });
  }
);

export const reportProperty = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const parsed = reportPropertySchema.parse(req.body);
    const report = await reportPropertyListing(String(req.params.id), req.user, parsed);
    sendSuccess(
      res,
      { report },
      { statusCode: 201, message: 'Thank you. Your report has been submitted for review.' }
    );
  }
);
