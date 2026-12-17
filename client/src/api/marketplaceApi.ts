import { apiClient } from './client';
import type { ApiSuccessResponse, User } from '../types/auth';
import type {
  AppointmentItem,
  Property,
  PropertySearchParams,
  PropertyStatus,
  ReportItem,
} from '../types/property';

export const propertiesApi = {
  async getHomeFeed() {
    const { data } = await apiClient.get<
      ApiSuccessResponse<{
        featured: Property[];
        recent: Property[];
        popularCities: Array<{ city: string; listingsCount: number; avgPrice: number }>;
      }>
    >('/properties/home-feed');
    return data.data;
  },

  async search(params: PropertySearchParams) {
    const cleanParams: Record<string, string | number> = {};
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== '') {
        cleanParams[k] = v as string | number;
      }
    }
    const { data } = await apiClient.get<ApiSuccessResponse<{ properties: Property[] }>>(
      '/properties',
      { params: cleanParams }
    );
    return { properties: data.data.properties, meta: data.meta! };
  },

  async getDetail(idOrSlug: string) {
    const { data } = await apiClient.get<
      ApiSuccessResponse<{ property: Property; similar: Property[] }>
    >(`/properties/${encodeURIComponent(idOrSlug)}`);
    return data.data;
  },

  async getMyListings() {
    const { data } = await apiClient.get<ApiSuccessResponse<{ properties: Property[] }>>(
      '/properties/my-listings'
    );
    return data.data.properties;
  },

  async create(formData: FormData) {
    const { data } = await apiClient.post<ApiSuccessResponse<{ property: Property }>>(
      '/properties',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return data.data.property;
  },

  async update(id: string, formData: FormData) {
    const { data } = await apiClient.patch<ApiSuccessResponse<{ property: Property }>>(
      `/properties/${id}`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return data.data.property;
  },

  async remove(id: string) {
    await apiClient.delete(`/properties/${id}`);
  },

  async report(id: string, payload: { reason: string; details: string }) {
    const { data } = await apiClient.post<ApiSuccessResponse<{ report: ReportItem }>>(
      `/properties/${id}/report`,
      payload
    );
    return data;
  },
};

export const appointmentsApi = {
  async getSlots(propertyId: string, date: string) {
    const { data } = await apiClient.get<
      ApiSuccessResponse<{ slots: Array<{ timeSlot: string; isAvailable: boolean }> }>
    >(`/appointments/slots/${propertyId}`, { params: { date } });
    return data.data.slots;
  },

  async book(payload: {
    propertyId: string;
    scheduledDate: string;
    timeSlot: string;
    notes?: string;
    guestName?: string;
    guestEmail?: string;
    guestPhone?: string;
  }) {
    const { data } = await apiClient.post<
      ApiSuccessResponse<{ appointment: AppointmentItem }>
    >('/appointments', payload);
    return data.data.appointment;
  },

  async getMine() {
    const { data } = await apiClient.get<
      ApiSuccessResponse<{
        requested: AppointmentItem[];
        received: AppointmentItem[];
      }>
    >('/appointments/mine');
    return data.data;
  },

  async updateStatus(
    id: string,
    payload: { status: 'confirmed' | 'cancelled'; cancellationReason?: string }
  ) {
    const { data } = await apiClient.patch<
      ApiSuccessResponse<{ appointment: AppointmentItem }>
    >(`/appointments/${id}/status`, payload);
    return data.data.appointment;
  },
};

export const favoritesApi = {
  async list() {
    const { data } = await apiClient.get<ApiSuccessResponse<{ properties: Property[] }>>(
      '/favorites'
    );
    return data.data.properties;
  },

  async getIds() {
    const { data } = await apiClient.get<ApiSuccessResponse<{ propertyIds: string[] }>>(
      '/favorites/ids'
    );
    return data.data.propertyIds;
  },

  async toggle(propertyId: string) {
    const { data } = await apiClient.post<ApiSuccessResponse<{ isSaved: boolean }>>(
      `/favorites/${propertyId}/toggle`
    );
    return data.data.isSaved;
  },
};

export const compareApi = {
  async fetch(ids: string[]) {
    const { data } = await apiClient.get<
      ApiSuccessResponse<{
        properties: Property[];
        highlights: {
          lowestPriceId: string;
          largestAreaId: string;
          bestValuePerSqFtId: string;
          allAmenities: string[];
        } | null;
      }>
    >('/compare', { params: { ids: ids.join(',') } });
    return data.data;
  },
};

export const dashboardApi = {
  async getSummary() {
    const { data } = await apiClient.get<
      ApiSuccessResponse<{
        stats: {
          savedCount: number;
          recentlyViewedCount: number;
          upcomingAppointmentsCount: number;
          pastAppointmentsCount: number;
          myListingsCount: number;
          totalListingViews: number;
        };
        charts: {
          appointmentsByStatus: Array<{ status: string; count: number }>;
          listingsByPurpose: Array<{ name: string; count: number }>;
        };
        upcomingAppointments: AppointmentItem[];
        recentSaved: Property[];
        recentViewed: Property[];
      }>
    >('/users/dashboard');
    return data.data;
  },

  async getRecentlyViewed() {
    const { data } = await apiClient.get<
      ApiSuccessResponse<{ properties: Array<Property & { viewedAt: string }> }>
    >('/users/recently-viewed');
    return data.data.properties;
  },
};

export const adminApi = {
  async getOverview() {
    const { data } = await apiClient.get<
      ApiSuccessResponse<{
        metrics: {
          totalUsers: number;
          totalProperties: number;
          totalAppointments: number;
          activeListings: number;
          pendingListings: number;
          reportedListings: number;
        };
        charts: {
          usersByRole: Array<{ role: string; count: number }>;
          propertiesByCity: Array<{ city: string; count: number }>;
          appointmentsByStatus: Array<{ status: string; count: number }>;
        };
      }>
    >('/admin/overview');
    return data.data;
  },

  async listUsers(params: { page?: number; q?: string; role?: string }) {
    const { data } = await apiClient.get<ApiSuccessResponse<{ users: User[] }>>(
      '/admin/users',
      { params }
    );
    return { users: data.data.users, meta: data.meta! };
  },

  async updateUser(
    id: string,
    payload: { role?: string; isActive?: boolean; isVerified?: boolean }
  ) {
    const { data } = await apiClient.patch<ApiSuccessResponse<{ user: User }>>(
      `/admin/users/${id}`,
      payload
    );
    return data.data.user;
  },

  async listProperties(params: { page?: number; q?: string; status?: string }) {
    const { data } = await apiClient.get<ApiSuccessResponse<{ properties: Property[] }>>(
      '/admin/properties',
      { params }
    );
    return { properties: data.data.properties, meta: data.meta! };
  },

  async moderateProperty(
    id: string,
    payload: { status?: PropertyStatus; isFeatured?: boolean; moderationNotes?: string }
  ) {
    const { data } = await apiClient.patch<ApiSuccessResponse<{ property: Property }>>(
      `/admin/properties/${id}`,
      payload
    );
    return data.data.property;
  },

  async listAppointments(params: { page?: number; status?: string }) {
    const { data } = await apiClient.get<
      ApiSuccessResponse<{ appointments: AppointmentItem[] }>
    >('/admin/appointments', { params });
    return { appointments: data.data.appointments, meta: data.meta! };
  },

  async updateAppointment(
    id: string,
    payload: { status: 'confirmed' | 'cancelled'; cancellationReason?: string }
  ) {
    const { data } = await apiClient.patch<
      ApiSuccessResponse<{ appointment: AppointmentItem }>
    >(`/admin/appointments/${id}`, payload);
    return data.data.appointment;
  },

  async listReports(params: { page?: number; status?: string }) {
    const { data } = await apiClient.get<ApiSuccessResponse<{ reports: ReportItem[] }>>(
      '/admin/reports',
      { params }
    );
    return { reports: data.data.reports, meta: data.meta! };
  },

  async resolveReport(
    id: string,
    payload: {
      status: 'open' | 'under_review' | 'resolved' | 'dismissed';
      adminNotes?: string;
      archiveProperty?: boolean;
    }
  ) {
    const { data } = await apiClient.patch<ApiSuccessResponse<{ report: ReportItem }>>(
      `/admin/reports/${id}`,
      payload
    );
    return data.data.report;
  },
};

export const publicApi = {
  async subscribeNewsletter(email: string) {
    const { data } = await apiClient.post<ApiSuccessResponse<null>>('/public/newsletter', {
      email,
    });
    return data;
  },

  async submitContact(payload: {
    name: string;
    email: string;
    phone?: string;
    subject: string;
    message: string;
  }) {
    const { data } = await apiClient.post<ApiSuccessResponse<{ inquiryId: string }>>(
      '/public/contact',
      payload
    );
    return data;
  },
};

export const aiApi = {
  async getStatus() {
    const { data } = await apiClient.get<
      ApiSuccessResponse<{
        enabled: boolean;
        providers: { llmConfigured: boolean; firecrawlConfigured: boolean };
      }>
    >('/ai/status');
    return data.data;
  },

  async search(query: string, includeExternal = false) {
    const { data } = await apiClient.post<
      ApiSuccessResponse<{
        intent: Record<string, unknown>;
        aiProvider: string;
        matches: Array<{
          property: Property;
          matchScore: number;
          matchReasons: string[];
        }>;
        alternatives: Array<{
          property: Property;
          matchScore: number;
          matchReasons: string[];
        }>;
        externalResults: Array<{
          title: string;
          url: string;
          domain: string;
          snippet: string;
          sourceName: string;
        }>;
      }>
    >('/ai/search', { query, includeExternal });
    return data.data;
  },
};
