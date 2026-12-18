import crypto from 'node:crypto';
import mongoose, { type FilterQuery, type SortOrder } from 'mongoose';
import { Favorite } from '../models/Favorite.js';
import { Property, type IProperty, type IPropertyImage } from '../models/Property.js';
import { RecentlyViewed } from '../models/RecentlyViewed.js';
import { Report } from '../models/Report.js';
import type { IUser } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import type {
  CreatePropertyInput,
  PropertyQueryInput,
  ReportPropertyInput,
  UpdatePropertyInput,
} from '../validators/propertyValidators.js';
import { deleteImageKitFiles, uploadPropertyImages } from './imageService.js';
import { createNotification } from './notificationService.js';
import { matchPropertyAgainstSavedSearches } from './savedSearchService.js';

function createUniqueSlug(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 64);
  const suffix = crypto.randomBytes(3).toString('hex');
  return `${base || 'property'}-${suffix}`;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function createPropertyListing(
  user: IUser,
  input: CreatePropertyInput,
  files: Express.Multer.File[]
): Promise<IProperty> {
  const existingImages = input.existingImages ?? [];
  if (existingImages.length + files.length > 4) {
    throw new AppError(
      'You can upload at most 4 images per property.',
      400,
      'MAX_IMAGES_EXCEEDED'
    );
  }

  const uploadedImages = await uploadPropertyImages(files);
  const images: IPropertyImage[] = [...existingImages, ...uploadedImages];

  const property = await Property.create({
    title: input.title,
    slug: createUniqueSlug(input.title),
    description: input.description,
    purpose: input.purpose,
    propertyType: input.propertyType,
    price: input.price,
    location: {
      address: input.location.address,
      locality: input.location.locality,
      city: input.location.city,
      state: input.location.state,
      pincode: input.location.pincode,
      coordinates: {
        type: 'Point',
        coordinates: [input.location.longitude, input.location.latitude],
      },
    },
    specs: input.specs,
    amenities: input.amenities ?? [],
    possessionStatus: input.possessionStatus,
    possessionDate: input.possessionDate ? new Date(input.possessionDate) : undefined,
    reraNumber: input.reraNumber || undefined,
    images,
    owner: user._id,
    status: 'active',
  });

  matchPropertyAgainstSavedSearches(property).catch(() => undefined);

  return property.populate('owner', 'name email phone role agencyName reraId city isVerified');
}

export async function searchProperties(query: PropertyQueryInput) {
  const filter: FilterQuery<IProperty> = {
    status: 'active',
  };

  if (query.featured === 'true') {
    filter.isFeatured = true;
  }

  if (query.purpose) {
    filter.purpose = query.purpose;
  }

  if (query.propertyType) {
    filter.propertyType = query.propertyType;
  }

  if (query.city) {
    filter['location.city'] = new RegExp(escapeRegex(query.city), 'i');
  }

  if (query.locality) {
    filter['location.locality'] = new RegExp(escapeRegex(query.locality), 'i');
  }

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    filter.price = {};
    if (query.minPrice !== undefined) filter.price.$gte = query.minPrice;
    if (query.maxPrice !== undefined) filter.price.$lte = query.maxPrice;
  }

  if (query.bhk !== undefined) {
    if (query.bhk >= 5) {
      filter['specs.bhk'] = { $gte: 5 };
    } else {
      filter['specs.bhk'] = query.bhk;
    }
  }

  if (query.minCarpetArea !== undefined || query.maxCarpetArea !== undefined) {
    filter['specs.carpetArea'] = {};
    if (query.minCarpetArea !== undefined) filter['specs.carpetArea'].$gte = query.minCarpetArea;
    if (query.maxCarpetArea !== undefined) filter['specs.carpetArea'].$lte = query.maxCarpetArea;
  }

  if (query.furnishing) {
    filter['specs.furnishing'] = query.furnishing;
  }

  if (query.possessionStatus) {
    filter.possessionStatus = query.possessionStatus;
  }

  if (query.verifiedOnly === 'true') {
    filter['nivaasVerification.status'] = 'verified';
  }

  if (
    query.neLat !== undefined &&
    query.neLng !== undefined &&
    query.swLat !== undefined &&
    query.swLng !== undefined &&
    query.neLat > query.swLat &&
    query.neLng > query.swLng
  ) {
    filter['location.coordinates'] = {
      $geoWithin: {
        $box: [
          [query.swLng, query.swLat],
          [query.neLng, query.neLat],
        ],
      },
    };
  }

  if (query.amenities) {
    const requestedAmenities = query.amenities
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    if (requestedAmenities.length > 0) {
      filter.amenities = {
        $all: requestedAmenities.map((a) => new RegExp(`^${escapeRegex(a)}$`, 'i')),
      };
    }
  }

  if (query.q) {
    const regex = new RegExp(escapeRegex(query.q), 'i');
    filter.$or = [
      { title: regex },
      { description: regex },
      { 'location.locality': regex },
      { 'location.city': regex },
      { 'location.address': regex },
    ];
  }

  let sortOption: Record<string, SortOrder> = { createdAt: -1 };
  switch (query.sort) {
    case 'price_asc':
      sortOption = { price: 1, createdAt: -1 };
      break;
    case 'price_desc':
      sortOption = { price: -1, createdAt: -1 };
      break;
    case 'area_desc':
      sortOption = { 'specs.carpetArea': -1, createdAt: -1 };
      break;
    case 'relevance':
      sortOption = { isFeatured: -1, viewsCount: -1, createdAt: -1 };
      break;
    case 'recent':
    default:
      sortOption = { createdAt: -1 };
      break;
  }

  const page = query.page;
  const limit = query.limit;
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Property.find(filter)
      .populate('owner', 'name phone role agencyName reraId isVerified')
      .sort(sortOption)
      .skip(skip)
      .limit(limit)
      .lean(),
    Property.countDocuments(filter),
  ]);

  return {
    items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getHomeFeed() {
  const [featured, recent, cityCounts] = await Promise.all([
    Property.find({ status: 'active', isFeatured: true })
      .populate('owner', 'name role agencyName isVerified')
      .sort({ createdAt: -1 })
      .limit(6)
      .lean(),
    Property.find({ status: 'active' })
      .populate('owner', 'name role agencyName isVerified')
      .sort({ createdAt: -1 })
      .limit(6)
      .lean(),
    Property.aggregate<{ _id: string; count: number; avgPrice: number }>([
      { $match: { status: 'active' } },
      {
        $group: {
          _id: '$location.city',
          count: { $sum: 1 },
          avgPrice: { $avg: '$price' },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]),
  ]);

  return {
    featured,
    recent,
    popularCities: cityCounts.map((c) => ({
      city: c._id,
      listingsCount: c.count,
      avgPrice: Math.round(c.avgPrice),
    })),
  };
}

export async function getPropertyByIdOrSlug(
  idOrSlug: string,
  viewerUser?: IUser,
  options?: { trackView?: boolean }
) {
  const query = mongoose.Types.ObjectId.isValid(idOrSlug)
    ? { _id: idOrSlug }
    : { slug: idOrSlug.toLowerCase() };

  const property = await Property.findOne(query).populate(
    'owner',
    'name email phone role agencyName reraId city bio isVerified'
  );

  if (!property) {
    throw new AppError('Property not found.', 404, 'PROPERTY_NOT_FOUND');
  }

  const isOwner =
    viewerUser && property.owner._id.toString() === viewerUser._id.toString();
  const isOwnerOrAdmin =
    viewerUser && (viewerUser.role === 'admin' || isOwner);

  if (property.status !== 'active' && !isOwnerOrAdmin) {
    throw new AppError('This listing is currently unavailable.', 404, 'PROPERTY_UNAVAILABLE');
  }

  // Increment view counter only for non-owner visits when tracking is enabled
  if (options?.trackView !== false && !isOwner) {
    await Property.updateOne({ _id: property._id }, { $inc: { viewsCount: 1 } });
  }

  if (viewerUser && options?.trackView !== false) {
    await RecentlyViewed.findOneAndUpdate(
      { user: viewerUser._id, property: property._id },
      { viewedAt: new Date() },
      { upsert: true, new: true }
    );
  }

  const similar = await Property.find({
    _id: { $ne: property._id },
    status: 'active',
    purpose: property.purpose,
    'location.city': property.location.city,
  })
    .populate('owner', 'name role agencyName isVerified')
    .sort({ isFeatured: -1, createdAt: -1 })
    .limit(3)
    .lean();

  const propertyObj = property.toObject();
  if (!viewerUser && propertyObj.owner && typeof propertyObj.owner === 'object') {
    const ownerObj = propertyObj.owner as unknown as Record<string, unknown>;
    delete ownerObj.email;
    delete ownerObj.phone;
  }

  return { property: propertyObj, similar };
}

export async function getMyListings(userId: string) {
  return Property.find({ owner: userId }).sort({ createdAt: -1 }).lean();
}

export async function updatePropertyListing(
  propertyId: string,
  user: IUser,
  input: UpdatePropertyInput,
  files: Express.Multer.File[]
): Promise<IProperty> {
  if (!mongoose.Types.ObjectId.isValid(propertyId)) {
    throw new AppError('Invalid property identifier.', 400, 'INVALID_ID');
  }

  const property = await Property.findById(propertyId);
  if (!property) {
    throw new AppError('Property not found.', 404, 'PROPERTY_NOT_FOUND');
  }

  const isOwner = property.owner.toString() === user._id.toString();
  if (!isOwner && user.role !== 'admin') {
    throw new AppError(
      'You do not have permission to edit this property.',
      403,
      'FORBIDDEN'
    );
  }

  // Handle images
  const keptImages = input.existingImages ?? property.images;
  if (keptImages.length + files.length > 4) {
    throw new AppError(
      'A property can have at most 4 images.',
      400,
      'MAX_IMAGES_EXCEEDED'
    );
  }

  const removedFileIds = property.images
    .filter((oldImg) => !keptImages.some((k) => k.fileId === oldImg.fileId))
    .map((img) => img.fileId);

  const newlyUploaded = await uploadPropertyImages(files);
  property.images = [...keptImages, ...newlyUploaded];

  const previousPrice = property.price;
  const previousStatus = property.status;

  if (input.title !== undefined) property.title = input.title;
  if (input.description !== undefined) property.description = input.description;
  if (input.purpose !== undefined) property.purpose = input.purpose;
  if (input.propertyType !== undefined) property.propertyType = input.propertyType;
  if (input.price !== undefined) property.price = input.price;
  if (input.amenities !== undefined) property.amenities = input.amenities;
  if (input.possessionStatus !== undefined) property.possessionStatus = input.possessionStatus;
  if (input.possessionDate !== undefined) {
    property.possessionDate = input.possessionDate
      ? new Date(input.possessionDate)
      : undefined;
  }
  if (input.reraNumber !== undefined) property.reraNumber = input.reraNumber;
  if (input.status !== undefined) {
    if (
      user.role !== 'admin' &&
      (property.status === 'rejected' || property.status === 'pending') &&
      input.status === 'active'
    ) {
      throw new AppError(
        'Listings awaiting or failing moderation can only be reactivated by an administrator.',
        403,
        'MODERATION_LOCKED'
      );
    }
    property.status = input.status;
  }

  if (input.location) {
    property.location = {
      address: input.location.address,
      locality: input.location.locality,
      city: input.location.city,
      state: input.location.state,
      pincode: input.location.pincode,
      coordinates: {
        type: 'Point',
        coordinates: [input.location.longitude, input.location.latitude],
      },
    };
  }

  if (input.specs) {
    property.specs = input.specs;
  }

  await property.save();

  if (removedFileIds.length > 0) {
    deleteImageKitFiles(removedFileIds).catch(() => undefined);
  }

  if (previousStatus !== 'active' && property.status === 'active') {
    matchPropertyAgainstSavedSearches(property).catch(() => undefined);
  }

  if (
    (input.price !== undefined && input.price !== previousPrice) ||
    (input.status !== undefined && input.status !== previousStatus)
  ) {
    Favorite.find({ property: property._id })
      .select('user')
      .lean()
      .then(async (favs) => {
        const changeMsg =
          input.price !== undefined && input.price < previousPrice
            ? `Price reduced on your saved property "${property.title}".`
            : `Status updated to "${property.status}" on your saved property "${property.title}".`;
        await Promise.allSettled(
          favs.map((f) =>
            createNotification({
              userId: f.user,
              type: 'favorite_updated',
              title: 'Saved Property Update',
              message: changeMsg,
              link: `/properties/${property.slug || property._id.toString()}`,
              metadata: { propertyId: property._id.toString() },
            })
          )
        );
      })
      .catch(() => undefined);
  }

  return property.populate('owner', 'name email phone role agencyName reraId isVerified');
}

export async function deletePropertyListing(
  propertyId: string,
  user: IUser
): Promise<void> {
  if (!mongoose.Types.ObjectId.isValid(propertyId)) {
    throw new AppError('Invalid property identifier.', 400, 'INVALID_ID');
  }

  const property = await Property.findById(propertyId);
  if (!property) {
    throw new AppError('Property not found.', 404, 'PROPERTY_NOT_FOUND');
  }

  const isOwner = property.owner.toString() === user._id.toString();
  if (!isOwner && user.role !== 'admin') {
    throw new AppError(
      'You do not have permission to delete this property.',
      403,
      'FORBIDDEN'
    );
  }

  const fileIds = property.images.map((img) => img.fileId);
  await property.deleteOne();

  if (fileIds.length > 0) {
    deleteImageKitFiles(fileIds).catch(() => undefined);
  }
}

export async function reportPropertyListing(
  propertyId: string,
  reporter: IUser | undefined,
  input: ReportPropertyInput
) {
  if (!mongoose.Types.ObjectId.isValid(propertyId)) {
    throw new AppError('Invalid property identifier.', 400, 'INVALID_ID');
  }

  const property = await Property.findById(propertyId);
  if (!property) {
    throw new AppError('Property not found.', 404, 'PROPERTY_NOT_FOUND');
  }

  return Report.create({
    property: property._id,
    reporter: reporter?._id,
    reason: input.reason,
    details: input.details,
  });
}
