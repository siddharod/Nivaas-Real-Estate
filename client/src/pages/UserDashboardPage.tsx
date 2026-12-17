import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Building2,
  Calendar,
  Eye,
  Heart,
  PlusCircle,
  Settings,
} from 'lucide-react';
import { dashboardApi } from '../api/marketplaceApi';
import { getApiErrorMessage } from '../api/client';
import { PropertyCard } from '../components/property/PropertyCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useSEO } from '../hooks/useSEO';
import type { AppointmentItem, Property } from '../types/property';

export function UserDashboardPage() {
  useSEO({
    title: 'Member Dashboard',
    description: 'Overview of your saved residences, upcoming viewings, and property listings on Nivaas.',
  });

  const { user } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<{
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
  } | null>(null);

  useEffect(() => {
    dashboardApi
      .getSummary()
      .then(setData)
      .catch((err) => showToast(getApiErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  const canList =
    user?.role === 'seller' || user?.role === 'agent' || user?.role === 'admin';

  const PIE_COLORS = ['#A66A45', '#35483D', '#77766F'];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header & Quick Nav */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">
            Personal Workspace
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">
            Welcome back, {user?.name}
          </h1>
          <p className="mt-1 text-sm text-muted">
            Track your saved residences, viewing schedule, and listing performance.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/saved">
            <Button variant="outline" size="sm">
              <Heart className="h-4 w-4" /> Saved
            </Button>
          </Link>
          <Link to="/recently-viewed">
            <Button variant="outline" size="sm">
              <Eye className="h-4 w-4" /> Recently Viewed
            </Button>
          </Link>
          <Link to="/appointments">
            <Button variant="outline" size="sm">
              <Calendar className="h-4 w-4" /> Appointments
            </Button>
          </Link>
          {canList && (
            <>
              <Link to="/my-listings">
                <Button variant="outline" size="sm">
                  <Building2 className="h-4 w-4" /> My Listings
                </Button>
              </Link>
              <Link to="/properties/create">
                <Button size="sm">
                  <PlusCircle className="h-4 w-4" /> List Property
                </Button>
              </Link>
            </>
          )}
          <Link to="/profile">
            <Button variant="ghost" size="sm">
              <Settings className="h-4 w-4" /> Settings
            </Button>
          </Link>
        </div>
      </div>

      {loading || !data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <Skeleton key={n} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : (
        <>
          {/* Stat Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              to="/saved"
              className="rounded-2xl border border-sand bg-surface p-5 shadow-card transition-colors hover:border-terracotta"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Saved Properties
              </p>
              <p className="mt-2 font-serif text-3xl font-semibold text-ink">
                {data.stats.savedCount}
              </p>
            </Link>
            <Link
              to="/appointments"
              className="rounded-2xl border border-sand bg-surface p-5 shadow-card transition-colors hover:border-terracotta"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Upcoming Viewings
              </p>
              <p className="mt-2 font-serif text-3xl font-semibold text-terracotta">
                {data.stats.upcomingAppointmentsCount}
              </p>
            </Link>
            <Link
              to="/recently-viewed"
              className="rounded-2xl border border-sand bg-surface p-5 shadow-card transition-colors hover:border-terracotta"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Recently Viewed
              </p>
              <p className="mt-2 font-serif text-3xl font-semibold text-ink">
                {data.stats.recentlyViewedCount}
              </p>
            </Link>
            <div className="rounded-2xl border border-sand bg-surface p-5 shadow-card">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                {canList ? 'My Listing Views' : 'Past Viewings'}
              </p>
              <p className="mt-2 font-serif text-3xl font-semibold text-forest">
                {canList
                  ? data.stats.totalListingViews
                  : data.stats.pastAppointmentsCount}
              </p>
            </div>
          </div>

          {/* Analytics Charts */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-sand bg-surface p-6 shadow-card">
              <h2 className="font-serif text-xl font-semibold text-ink">
                Appointments by Status
              </h2>
              <div className="mt-4 h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.charts.appointmentsByStatus}>
                    <XAxis dataKey="status" stroke="#77766F" fontSize={12} />
                    <YAxis allowDecimals={false} stroke="#77766F" fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#A66A45" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-sand bg-surface p-6 shadow-card">
              <h2 className="font-serif text-xl font-semibold text-ink">
                Portfolio &amp; Viewing Split
              </h2>
              <div className="mt-4 h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={
                        canList && data.stats.myListingsCount > 0
                          ? data.charts.listingsByPurpose
                          : data.charts.appointmentsByStatus
                      }
                      dataKey="count"
                      nameKey={canList && data.stats.myListingsCount > 0 ? 'name' : 'status'}
                      cx="50%"
                      cy="50%"
                      outerRadius={78}
                      label
                    >
                      {PIE_COLORS.map((color, idx) => (
                        <Cell key={color} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Upcoming Appointments */}
          <section className="rounded-2xl border border-sand bg-surface p-6 shadow-card">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-ink">
                Upcoming Site Visits
              </h2>
              <Link
                to="/appointments"
                className="text-xs font-semibold text-terracotta hover:underline"
              >
                Manage all
              </Link>
            </div>
            {data.upcomingAppointments.length === 0 ? (
              <p className="text-sm text-muted">
                No upcoming viewing appointments scheduled yet.
              </p>
            ) : (
              <div className="divide-y divide-sand">
                {data.upcomingAppointments.map((appt) => (
                  <div
                    key={appt._id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-ink">
                        {appt.property?.title || 'Property Viewing'}
                      </p>
                      <p className="text-xs text-muted">
                        {appt.scheduledDate} at {appt.timeSlot} IST &bull;{' '}
                        {appt.guestInfo.name}
                      </p>
                    </div>
                    <Badge
                      tone={appt.status === 'confirmed' ? 'forest' : 'terracotta'}
                      className="capitalize"
                    >
                      {appt.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recent Saved */}
          {data.recentSaved.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-semibold text-ink">
                  Recently Saved
                </h2>
                <Link
                  to="/saved"
                  className="text-xs font-semibold text-terracotta hover:underline"
                >
                  View all saved
                </Link>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {data.recentSaved.slice(0, 3).map((prop) => (
                  <PropertyCard key={prop._id} property={prop} isSaved />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
