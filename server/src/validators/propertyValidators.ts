import { z } from 'zod';

const optionalJsonParse = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess((val) => {
    if (typeof val === 'string') {
      try {
        return JSON.parse(val);
      } catch {
        return val;
      }
    }
    return val;
  }, schema);

const imageInputSchema = z.object({
  url: z.string().url(),
  fileId: z.string().min(1),
  thumbnailUrl: z.string().url().optional(),
  caption: z.string().max(120).optional(),
});

const locationSchema = z.object({
  address: z.string().trim().min(5, 'Address must be at least 5 characters').max(250),
  locality: z.string().trim().min(2, 'Locality is required').max(100),
  city: z.string().trim().min(2, 'City is required').max(80),
  state: z.string().trim().min(2, 'State is required').max(80),
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9][0-9]{5}$/, 'Enter a valid 6-digit Indian pincode'),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
});

const specsSchema = z.object({
  bhk: z.coerce.number().int().min(0).max(20),
  bathrooms: z.coerce.number().int().min(0).max(20),
  balconies: z.coerce.number().int().min(0).max(20).default(0),
  carpetArea: z.coerce.number().positive('Carpet area must be greater than 0'),
  builtUpArea: z.coerce.number().positive().optional(),
  furnishing: z
    .enum(['unfurnished', 'semi-furnished', 'fully-furnished'])
    .default('unfurnished'),
  parking: z.coerce.number().int().min(0).max(20).default(0),
  floorNumber: z.coerce.number().int().min(0).max(150).optional(),
  totalFloors: z.coerce.number().int().min(1).max(150).optional(),
  facing: z.string().trim().max(40).optional(),
});

export const createPropertySchema = z.object({
  title: z.string().trim().min(5, 'Title must be at least 5 characters').max(140),
  description: z
    .string()
    .trim()
    .min(20, 'Description must be at least 20 characters')
    .max(4000),
  purpose: z.enum(['sale', 'rent']),
  propertyType: z.enum(['apartment', 'villa', 'plot', 'commercial']),
  price: z.coerce.number().positive('Price must be greater than 0'),
  location: optionalJsonParse(locationSchema),
  specs: optionalJsonParse(specsSchema),
  amenities: optionalJsonParse(z.array(z.string().trim().min(1)).max(30)).default([]),
  possessionStatus: z
    .enum(['ready_to_move', 'under_construction'])
    .default('ready_to_move'),
  possessionDate: z.string().optional(),
  reraNumber: z.string().trim().max(40).optional(),
  existingImages: optionalJsonParse(z.array(imageInputSchema).max(4)).optional(),
});

export const updatePropertySchema = createPropertySchema.partial().extend({
  status: z.enum(['active', 'sold', 'rented', 'archived']).optional(),
});

export const propertyQuerySchema = z.object({
  q: z.string().trim().optional(),
  city: z.string().trim().optional(),
  locality: z.string().trim().optional(),
  purpose: z.enum(['sale', 'rent']).optional(),
  propertyType: z.enum(['apartment', 'villa', 'plot', 'commercial']).optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().positive().optional(),
  bhk: z.coerce.number().int().min(0).optional(),
  minCarpetArea: z.coerce.number().positive().optional(),
  maxCarpetArea: z.coerce.number().positive().optional(),
  furnishing: z.enum(['unfurnished', 'semi-furnished', 'fully-furnished']).optional(),
  amenities: z.string().trim().optional(), // comma-separated
  possessionStatus: z.enum(['ready_to_move', 'under_construction']).optional(),
  verifiedOnly: z.enum(['true', 'false']).optional(),
  neLat: z.coerce.number().min(-90).max(90).optional(),
  neLng: z.coerce.number().min(-180).max(180).optional(),
  swLat: z.coerce.number().min(-90).max(90).optional(),
  swLng: z.coerce.number().min(-180).max(180).optional(),
  sort: z
    .enum(['recent', 'price_asc', 'price_desc', 'relevance', 'area_desc'])
    .default('recent'),
  featured: z
    .enum(['true', 'false'])
    .optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export const reportPropertySchema = z.object({
  reason: z.enum([
    'fake_listing',
    'incorrect_price',
    'sold_out',
    'spam',
    'inappropriate',
    'other',
  ]),
  details: z.string().trim().min(10, 'Please provide at least 10 characters').max(1000),
});

export type CreatePropertyInput = z.infer<typeof createPropertySchema>;
export type UpdatePropertyInput = z.infer<typeof updatePropertySchema>;
export type PropertyQueryInput = z.infer<typeof propertyQuerySchema>;
export type ReportPropertyInput = z.infer<typeof reportPropertySchema>;
