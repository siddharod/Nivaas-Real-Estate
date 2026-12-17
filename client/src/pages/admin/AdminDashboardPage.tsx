import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { adminApi } from '../../api/marketplaceApi';
import { getApiErrorMessage } from '../../api/client';
import { AdminNav } from '../../components/layout/AdminNav';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../context/ToastContext';
import { useSEO } from '../../hooks/useSEO';

export function AdminDashboardPage() {
  useSEO({
    title: 'Admin Dashboard',
    description: 'Platform analytics and moderation overview for Nivaas.',
  });

  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<{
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
  } | null>(null);

  useEffect(() => {
    adminApi
      .getOverview()
      .then(setData)
      .catch((err) => showToast(getApiErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-forest">
          Administration
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">
          Admin Dashboard
        </h1>
      </div>

      <AdminNav />

      {loading || !data ? (
        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <Skeleton key={n} className="h-24 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {[
              { label: 'Total Users', value: data.metrics.totalUsers },
              { label: 'Total Properties', value: data.metrics.totalProperties },
              { label: 'Active Listings', value: data.metrics.activeListings },
              { label: 'Pending Listings', value: data.metrics.pendingListings },
              { label: 'Appointments', value: data.metrics.totalAppointments },
              { label: 'Open Reports', value: data.metrics.reportedListings },
            ].map((card) => (
              <div
                key={card.label}
                className="rounded-2xl border border-sand bg-surface p-5 shadow-card"
              >
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  {card.label}
                </p>
                <p className="mt-2 font-serif text-3xl font-semibold text-ink">
                  {card.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-sand bg-surface p-6 shadow-card">
              <h2 className="font-serif text-xl font-semibold text-ink">
                Listings by City
              </h2>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.charts.propertiesByCity}>
                    <XAxis dataKey="city" stroke="#77766F" fontSize={12} />
                    <YAxis allowDecimals={false} stroke="#77766F" fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#35483D" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-sand bg-surface p-6 shadow-card">
              <h2 className="font-serif text-xl font-semibold text-ink">
                Users by Role
              </h2>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.charts.usersByRole}>
                    <XAxis dataKey="role" stroke="#77766F" fontSize={12} />
                    <YAxis allowDecimals={false} stroke="#77766F" fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#A66A45" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
