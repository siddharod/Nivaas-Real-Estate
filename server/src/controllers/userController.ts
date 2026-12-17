import type { Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.js';
import { Appointment } from '../models/Appointment.js';
import { Favorite } from '../models/Favorite.js';
import { Property } from '../models/Property.js';
import { RecentlyViewed } from '../models/RecentlyViewed.js';
import { updateUserPassword, updateUserProfile } from '../services/authService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import type {
  UpdatePasswordInput,
  UpdateProfileInput,
} from '../validators/authValidators.js';

export const updateProfile = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
    }

    const updatedUser = await updateUserProfile(
      req.user._id.toString(),
      req.body as UpdateProfileInput
    );

    sendSuccess(
      res,
      { user: updatedUser.toPublicJSON() },
      { message: 'Profile updated successfully.' }
    );
  }
);

export const changePassword = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
    }

    await updateUserPassword(req.user._id.toString(), req.body as UpdatePasswordInput);

    sendSuccess(res, null, { message: 'Password updated successfully.' });
  }
);

export const getRecentlyViewedList = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
    }

    const records = await RecentlyViewed.find({ user: req.user._id })
      .sort({ viewedAt: -1 })
      .limit(12)
      .populate({
        path: 'property',
        match: { status: 'active' },
        populate: { path: 'owner', select: 'name role agencyName isVerified' },
      })
      .lean();

    const properties = records
      .filter((r) => Boolean(r.property))
      .map((r) => ({
        ...r.property,
        viewedAt: r.viewedAt,
      }));

    sendSuccess(res, { properties });
  }
);

export const getDashboardSummary = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
    }

    const userId = req.user._id;
    const todayStr = new Date().toISOString().slice(0, 10);

    const [savedDocs, viewedDocs, myAppointments, myListings] = await Promise.all([
      Favorite.find({ user: userId })
        .sort({ createdAt: -1 })
        .limit(4)
        .populate({
          path: 'property',
          populate: { path: 'owner', select: 'name role agencyName isVerified' },
        })
        .lean(),
      RecentlyViewed.find({ user: userId })
        .sort({ viewedAt: -1 })
        .limit(4)
        .populate({
          path: 'property',
          match: { status: 'active' },
          populate: { path: 'owner', select: 'name role agencyName isVerified' },
        })
        .lean(),
      Appointment.find({
        $or: [{ requester: userId }, { owner: userId }],
      })
        .populate('property', 'title slug location price purpose images')
        .sort({ scheduledDate: 1 })
        .lean(),
      Property.find({ owner: userId }).lean(),
    ]);

    const [savedTotal, viewedTotal] = await Promise.all([
      Favorite.countDocuments({ user: userId }),
      RecentlyViewed.countDocuments({ user: userId }),
    ]);

    const upcomingAppointments = myAppointments.filter(
      (a) => a.scheduledDate >= todayStr && a.status !== 'cancelled'
    );
    const pastAppointments = myAppointments.filter(
      (a) => a.scheduledDate < todayStr || a.status === 'cancelled'
    );

    const totalListingViews = myListings.reduce((sum, p) => sum + (p.viewsCount || 0), 0);

    const appointmentsByStatus = [
      {
        status: 'Pending',
        count: myAppointments.filter((a) => a.status === 'pending').length,
      },
      {
        status: 'Confirmed',
        count: myAppointments.filter((a) => a.status === 'confirmed').length,
      },
      {
        status: 'Cancelled',
        count: myAppointments.filter((a) => a.status === 'cancelled').length,
      },
    ];

    const listingsByPurpose = [
      {
        name: 'For Sale',
        count: myListings.filter((p) => p.purpose === 'sale').length,
      },
      {
        name: 'For Rent',
        count: myListings.filter((p) => p.purpose === 'rent').length,
      },
    ];

    sendSuccess(res, {
      stats: {
        savedCount: savedTotal,
        recentlyViewedCount: viewedTotal,
        upcomingAppointmentsCount: upcomingAppointments.length,
        pastAppointmentsCount: pastAppointments.length,
        myListingsCount: myListings.length,
        totalListingViews,
      },
      charts: {
        appointmentsByStatus,
        listingsByPurpose,
      },
      upcomingAppointments: upcomingAppointments.slice(0, 5),
      recentSaved: savedDocs.map((d) => d.property).filter(Boolean),
      recentViewed: viewedDocs.map((d) => d.property).filter(Boolean),
    });
  }
);
