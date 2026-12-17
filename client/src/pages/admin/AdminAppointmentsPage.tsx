import { useEffect, useState } from 'react';
import { adminApi } from '../../api/marketplaceApi';
import { getApiErrorMessage } from '../../api/client';
import { AdminNav } from '../../components/layout/AdminNav';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../context/ToastContext';
import { useSEO } from '../../hooks/useSEO';
import type { AppointmentItem } from '../../types/property';

export function AdminAppointmentsPage() {
  useSEO({
    title: 'Manage Appointments',
    description: 'Oversee and moderate viewing appointments across Nivaas.',
  });

  const { showToast } = useToast();
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    adminApi
      .listAppointments({})
      .then((res) => setAppointments(res.appointments))
      .catch((err) => showToast(getApiErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleUpdate = async (id: string, status: 'confirmed' | 'cancelled') => {
    try {
      await adminApi.updateAppointment(id, { status });
      showToast(`Appointment ${status}.`, 'success');
      load();
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-4 font-serif text-3xl font-semibold text-ink">
        Manage Appointments
      </h1>
      <AdminNav />

      {loading ? (
        <Skeleton className="h-72 w-full rounded-2xl" />
      ) : (
        <div className="space-y-3">
          {appointments.map((appt) => (
            <div
              key={appt._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-sand bg-surface p-5 shadow-card sm:flex-row sm:items-center"
            >
              <div>
                <Badge
                  tone={
                    appt.status === 'confirmed'
                      ? 'forest'
                      : appt.status === 'cancelled'
                        ? 'danger'
                        : 'terracotta'
                  }
                  className="capitalize"
                >
                  {appt.status}
                </Badge>
                <p className="mt-1 font-serif text-lg font-semibold text-ink">
                  {appt.property?.title}
                </p>
                <p className="text-xs text-muted">
                  {appt.scheduledDate} at {appt.timeSlot} IST &bull; Visitor:{' '}
                  {appt.guestInfo.name} ({appt.guestInfo.email})
                </p>
              </div>
              <div className="flex gap-2">
                {appt.status === 'pending' && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleUpdate(appt._id, 'confirmed')}
                  >
                    Confirm
                  </Button>
                )}
                {appt.status !== 'cancelled' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleUpdate(appt._id, 'cancelled')}
                  >
                    Cancel
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
