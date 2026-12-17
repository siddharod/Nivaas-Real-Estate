export type ListingPurpose = 'sale' | 'rent';
export type PropertyType = 'apartment' | 'villa' | 'plot' | 'commercial';
export type FurnishingStatus = 'unfurnished' | 'semi-furnished' | 'fully-furnished';
export type PossessionStatus = 'ready_to_move' | 'under_construction';
export type PropertyStatus =
  | 'pending'
  | 'active'
  | 'rejected'
  | 'sold'
  | 'rented'
  | 'archived';

export interface PropertyImage {
  url: string;
  fileId: string;
  thumbnailUrl?: string;
  caption?: string;
}

export interface PropertyOwnerSummary {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  role: string;
  agencyName?: string;
  reraId?: string;
  city?: string;
  bio?: string;
  isVerified?: boolean;
}

export interface Property {
  _id: string;
  title: string;
  slug: string;
  description: string;
  purpose: ListingPurpose;
  propertyType: PropertyType;
  price: number;
  pricePerSqFt: number;
  location: {
    address: string;
    locality: string;
    city: string;
    state: string;
    pincode: string;
    coordinates: {
      type: 'Point';
      coordinates: [number, number]; // [lng, lat]
    };
  };
  specs: {
    bhk: number;
    bathrooms: number;
    balconies: number;
    carpetArea: number;
    builtUpArea?: number;
    furnishing: FurnishingStatus;
    parking: number;
    floorNumber?: number;
    totalFloors?: number;
    facing?: string;
  };
  amenities: string[];
  possessionStatus: PossessionStatus;
  possessionDate?: string;
  reraNumber?: string;
  images: PropertyImage[];
  owner: PropertyOwnerSummary;
  status: PropertyStatus;
  isFeatured: boolean;
  viewsCount: number;
  moderationNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PropertySearchParams {
  q?: string;
  city?: string;
  locality?: string;
  purpose?: ListingPurpose | '';
  propertyType?: PropertyType | '';
  minPrice?: number | string;
  maxPrice?: number | string;
  bhk?: number | string;
  minCarpetArea?: number | string;
  furnishing?: FurnishingStatus | '';
  amenities?: string;
  possessionStatus?: PossessionStatus | '';
  sort?: 'recent' | 'price_asc' | 'price_desc' | 'relevance' | 'area_desc';
  page?: number;
  limit?: number;
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled';

export interface AppointmentItem {
  _id: string;
  property: {
    _id: string;
    title: string;
    slug?: string;
    location: { locality: string; city: string };
    price: number;
    purpose: ListingPurpose;
    images?: PropertyImage[];
  };
  owner: {
    _id: string;
    name: string;
    email?: string;
    phone?: string;
    agencyName?: string;
  };
  requester?: {
    _id: string;
    name: string;
    email?: string;
    phone?: string;
  };
  guestInfo: {
    name: string;
    email: string;
    phone: string;
  };
  scheduledDate: string;
  timeSlot: string;
  notes?: string;
  status: AppointmentStatus;
  cancelledBy?: string;
  cancellationReason?: string;
  createdAt: string;
}

export interface ReportItem {
  _id: string;
  property?: {
    _id: string;
    title: string;
    slug: string;
    status: PropertyStatus;
    location: { locality: string; city: string };
    price: number;
  };
  reporter?: {
    _id: string;
    name: string;
    email: string;
  };
  reason: string;
  details: string;
  status: 'open' | 'under_review' | 'resolved' | 'dismissed';
  adminNotes?: string;
  createdAt: string;
}
