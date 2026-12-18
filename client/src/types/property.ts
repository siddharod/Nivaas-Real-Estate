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

export type PropertyVerificationStatus =
  | 'unverified'
  | 'pending'
  | 'verified'
  | 'rejected';

export interface VerificationDocument {
  name: string;
  url: string;
  fileId: string;
  mimeType: string;
}

export interface VerificationHistoryEntry {
  status: PropertyVerificationStatus;
  notes?: string;
  at: string;
}

export interface NivaasVerification {
  status: PropertyVerificationStatus;
  ownershipType?: 'owner' | 'authorized_agent' | 'builder';
  submittedNotes?: string;
  submittedAt?: string;
  reviewedAt?: string;
  rejectionReason?: string;
  documents: VerificationDocument[];
  history: VerificationHistoryEntry[];
}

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
  nivaasVerification?: NivaasVerification;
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
  verifiedOnly?: 'true' | '';
  neLat?: number;
  neLng?: number;
  swLat?: number;
  swLng?: number;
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

export interface NotificationItem {
  _id: string;
  type:
    | 'appointment_confirmed'
    | 'appointment_cancelled'
    | 'appointment_updated'
    | 'new_message'
    | 'verification_updated'
    | 'saved_search_match'
    | 'favorite_updated'
    | 'account_alert';
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface SavedSearchFilters {
  q?: string;
  city?: string;
  locality?: string;
  purpose?: ListingPurpose;
  propertyType?: PropertyType;
  minPrice?: number;
  maxPrice?: number;
  bhk?: number;
  minCarpetArea?: number;
  furnishing?: FurnishingStatus;
  possessionStatus?: PossessionStatus;
  amenities?: string[];
}

export interface SavedSearchItem {
  _id: string;
  name: string;
  filters: SavedSearchFilters;
  notificationsEnabled: boolean;
  emailAlertsEnabled: boolean;
  matchedPropertyIds: string[];
  lastMatchedAt?: string;
  createdAt: string;
}

export interface ConversationItem {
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
  buyer: {
    _id: string;
    name: string;
    role: string;
    city?: string;
    agencyName?: string;
  };
  seller: {
    _id: string;
    name: string;
    role: string;
    city?: string;
    agencyName?: string;
    reraId?: string;
  };
  lastMessageText?: string;
  lastMessageAt: string;
  unreadCount?: number;
  peerOnline?: boolean;
}

export interface MessageItem {
  _id: string;
  conversation: string;
  sender: string;
  body: string;
  clientMessageId?: string;
  readBy: string[];
  readAt?: string;
  createdAt: string;
}

export interface NearbyAmenityItem {
  id: string;
  name: string;
  category: 'school' | 'hospital' | 'metro' | 'railway' | 'bus_stop' | 'shopping';
  distanceMeters: number;
  lat: number;
  lng: number;
}

export interface PriceIntelligenceData {
  coverage: {
    totalSampleSize: number;
    citiesCount: number;
    localitiesCount: number;
    insufficientData: boolean;
    disclaimer: string;
  };
  summary: {
    avgPrice: number;
    avgPricePerSqFt: number;
    avgCarpetArea: number;
  };
  availableCities: string[];
  localityStats: Array<{
    city: string;
    locality: string;
    label: string;
    avgPrice: number;
    avgPricePerSqFt: number;
    minPrice: number;
    maxPrice: number;
    sampleCount: number;
  }>;
  priceTrends: Array<{
    month: string;
    avgPrice: number;
    avgPricePerSqFt: number;
    listingsCount: number;
  }>;
  segmentComparison: Array<{
    segment: string;
    avgPrice: number;
    avgPricePerSqFt: number;
    sampleCount: number;
  }>;
  budgetAnalysis: Array<{
    range: string;
    count: number;
    avgPricePerSqFt: number;
  }>;
}
