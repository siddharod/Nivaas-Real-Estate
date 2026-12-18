import mongoose from 'mongoose';
import type { IProperty } from '../models/Property.js';
import {
  SavedSearch,
  type ISavedSearch,
  type ISavedSearchFilters,
} from '../models/SavedSearch.js';
import type { INotificationPreferences } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { sendSavedSearchAlertEmail } from './emailService.js';
import { createNotification } from './notificationService.js';

function formatInrShort(amount: number): string {
  if (amount >= 10_000_000) return `₹${(amount / 10_000_000).toFixed(2)} Cr`;
  if (amount >= 100_000) return `₹${(amount / 100_000).toFixed(2)} L`;
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function doesPropertyMatchFilters(
  property: IProperty,
  filters: ISavedSearchFilters
): boolean {
  if (filters.purpose && property.purpose !== filters.purpose) return false;
  if (filters.propertyType && property.propertyType !== filters.propertyType) return false;
  if (
    filters.city &&
    !property.location.city.toLowerCase().includes(filters.city.trim().toLowerCase())
  ) {
    return false;
  }
  if (
    filters.locality &&
    !property.location.locality
      .toLowerCase()
      .includes(filters.locality.trim().toLowerCase())
  ) {
    return false;
  }
  if (filters.minPrice !== undefined && property.price < filters.minPrice) return false;
  if (filters.maxPrice !== undefined && property.price > filters.maxPrice) return false;
  if (filters.bhk !== undefined) {
    if (filters.bhk >= 5 && property.specs.bhk < 5) return false;
    if (filters.bhk < 5 && property.specs.bhk !== filters.bhk) return false;
  }
  if (
    filters.minCarpetArea !== undefined &&
    property.specs.carpetArea < filters.minCarpetArea
  ) {
    return false;
  }
  if (filters.furnishing && property.specs.furnishing !== filters.furnishing) {
    return false;
  }
  if (
    filters.possessionStatus &&
    property.possessionStatus !== filters.possessionStatus
  ) {
    return false;
  }
  if (filters.amenities && filters.amenities.length > 0) {
    const propAmenities = new Set(
      (property.amenities ?? []).map((a) => a.toLowerCase())
    );
    for (const reqAmenity of filters.amenities) {
      if (!propAmenities.has(reqAmenity.toLowerCase())) return false;
    }
  }
  if (filters.q) {
    const q = filters.q.trim().toLowerCase();
    const haystack = [
      property.title,
      property.description,
      property.location.locality,
      property.location.city,
      property.location.address,
    ]
      .join(' ')
      .toLowerCase();
    if (!haystack.includes(q)) return false;
  }
  return true;
}

export async function listSavedSearches(userId: string) {
  return SavedSearch.find({ user: userId }).sort({ createdAt: -1 }).lean();
}

export async function createSavedSearch(
  userId: string,
  payload: {
    name: string;
    filters: ISavedSearchFilters;
    notificationsEnabled?: boolean;
    emailAlertsEnabled?: boolean;
  }
): Promise<ISavedSearch> {
  const count = await SavedSearch.countDocuments({ user: userId });
  if (count >= 20) {
    throw new AppError(
      'You can save up to 20 searches. Delete an older search to add a new one.',
      400,
      'SAVED_SEARCH_LIMIT_REACHED'
    );
  }

  return SavedSearch.create({
    user: userId,
    name: payload.name,
    filters: payload.filters,
    notificationsEnabled: payload.notificationsEnabled ?? true,
    emailAlertsEnabled: payload.emailAlertsEnabled ?? true,
  });
}

export async function updateSavedSearch(
  searchId: string,
  userId: string,
  payload: {
    name?: string;
    filters?: ISavedSearchFilters;
    notificationsEnabled?: boolean;
    emailAlertsEnabled?: boolean;
  }
) {
  if (!mongoose.Types.ObjectId.isValid(searchId)) {
    throw new AppError('Invalid saved search ID.', 400, 'INVALID_ID');
  }

  const savedSearch = await SavedSearch.findOne({ _id: searchId, user: userId });
  if (!savedSearch) {
    throw new AppError('Saved search not found.', 404, 'SAVED_SEARCH_NOT_FOUND');
  }

  if (payload.name !== undefined) savedSearch.name = payload.name;
  if (payload.filters !== undefined) savedSearch.filters = payload.filters;
  if (payload.notificationsEnabled !== undefined) {
    savedSearch.notificationsEnabled = payload.notificationsEnabled;
  }
  if (payload.emailAlertsEnabled !== undefined) {
    savedSearch.emailAlertsEnabled = payload.emailAlertsEnabled;
  }

  await savedSearch.save();
  return savedSearch;
}

export async function deleteSavedSearch(searchId: string, userId: string): Promise<void> {
  if (!mongoose.Types.ObjectId.isValid(searchId)) {
    throw new AppError('Invalid saved search ID.', 400, 'INVALID_ID');
  }

  const deleted = await SavedSearch.findOneAndDelete({ _id: searchId, user: userId });
  if (!deleted) {
    throw new AppError('Saved search not found.', 404, 'SAVED_SEARCH_NOT_FOUND');
  }
}

export async function matchPropertyAgainstSavedSearches(
  property: IProperty
): Promise<number> {
  if (property.status !== 'active') return 0;

  // Narrow candidates efficiently with top-level indexed filters
  const candidateSearches = await SavedSearch.find({
    notificationsEnabled: true,
    user: { $ne: property.owner },
    matchedPropertyIds: { $ne: property._id },
    $or: [
      { 'filters.purpose': { $exists: false } },
      { 'filters.purpose': null },
      { 'filters.purpose': property.purpose },
    ],
  })
    .populate('user', 'name email isActive notificationPreferences')
    .lean();

  let matchedCount = 0;

  for (const search of candidateSearches) {
    if (!doesPropertyMatchFilters(property, search.filters ?? {})) {
      continue;
    }

    const userDoc = search.user as unknown as {
      _id: mongoose.Types.ObjectId;
      name: string;
      email: string;
      isActive?: boolean;
      notificationPreferences?: INotificationPreferences;
    } | null;

    if (!userDoc || userDoc.isActive === false) continue;

    // Atomic deduplication guard: only trigger if property._id is not yet recorded
    const updated = await SavedSearch.findOneAndUpdate(
      { _id: search._id, matchedPropertyIds: { $ne: property._id } },
      {
        $addToSet: { matchedPropertyIds: property._id },
        $set: { lastMatchedAt: new Date() },
      },
      { new: true }
    );

    if (!updated) continue;
    matchedCount++;

    const prefs = userDoc.notificationPreferences;
    const slugOrId = property.slug || property._id.toString();
    const localityCity = `${property.location.locality}, ${property.location.city}`;

    if (prefs?.savedSearchAlerts !== false) {
      await createNotification({
        userId: userDoc._id,
        type: 'saved_search_match',
        title: `New match for "${search.name}"`,
        message: `${property.title} in ${localityCity} (${formatInrShort(property.price)})`,
        link: `/properties/${slugOrId}`,
        metadata: {
          propertyId: property._id.toString(),
          savedSearchId: search._id.toString(),
        },
      });
    }

    if (
      search.emailAlertsEnabled &&
      prefs?.emailAlerts !== false &&
      prefs?.savedSearchAlerts !== false &&
      userDoc.email
    ) {
      sendSavedSearchAlertEmail({
        to: userDoc.email,
        recipientName: userDoc.name,
        searchName: search.name,
        propertyTitle: property.title,
        localityCity,
        priceFormatted: formatInrShort(property.price),
        propertySlugOrId: slugOrId,
      }).catch(() => undefined);
    }
  }

  return matchedCount;
}
