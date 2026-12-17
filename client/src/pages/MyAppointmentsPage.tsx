import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, XCircle } from 'lucide-react';
import { appointmentsApi } from '../api/marketplaceApi';
import { getApiErrorMessage } from '../api/client';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { useToast } from '../context/ToastContext';
import { useSEO } from '../hooks/useSEO';
import type { AppointmentItem } from '../types/property';
import { formatINR } from '../utils/currency';

export function MyAppointmentsPage() {
  useSEO({
    title: 'My Appointments',
    description: 'Manage your upcoming and past property viewing appointments.',
  });

  const { showToast } = useToast();
  const [requested, setRequested] = useState<AppointmentItem[]>([]);
  const [received, setReceived] = useState<AppointmentItem[]>([]);
  const [tab, setTab] = useState<'requested' | 'received'>('requested');
  const [loading, setLoading] = useState(true);

  const loadAppointments = () => {
    setLoading(true);
    appointmentsApi
      .getMine()
      .then((data) => {
        setRequested(data.requested);
        setReceived(data.received);
      })
      .catch((err) => showToast(getApiErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const handleStatusUpdate = async (
    id: string,
    status: 'confirmed' | 'cancelled'
  ) => {
    try {
      await appointmentsApi.updateStatus(id, { status });
      showToast(`Appointment ${status}.`, 'success');
      loadAppointments();
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    }
  };

  const today = new Date().toISOString().slice(0, 10);
  const activeList = tab === 'requested' ? requested : received;
  const upcoming = activeList.filter(
    (a) => a.scheduledDate >= today && a.status !== 'cancelled'
  );
  const past = activeList.filter(
    (a) => a.scheduledDate < today || a.status === 'cancelled'
  );

  const renderCard = (appt: AppointmentItem, isOwnerView: boolean) => (
    <div
      key={appt._id}
      className="flex flex-col justify-between gap-4 rounded-2xl border border-sand bg-surface p-5 shadow-card sm:flex-row sm:items-center"
    >
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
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
          <span className="inline-flex items-center gap-1 text-xs font-medium text-muted">
            <Calendar className="h-3.5 w-3.5" />
            {appt.scheduledDate} at {appt.timeSlot} IST
          </span>
        </div>
        <Link
          to={`/properties/${appt.property?.slug || appt.property?._id}`}
          className="block font-serif text-lg font-semibold text-ink hover:text-terracotta"
        >
          {appt.property?.title}
        </Link>
        <p className="text-xs text-muted">
          {appt.property?.location?.locality}, {appt.property?.location?.city} &bull;{' '}
          {appt.property?.price ? formatINR(appt.property.price) : ''}
        </p>
        <p className="text-xs text-ink/80">
          Visitor: {appt.guestInfo.name} ({appt.guestInfo.phone})
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {isOwnerView && appt.status === 'pending' && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => handleStatusUpdate(appt._id, 'confirmed')}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Confirm
          </Button>
        )}
        {appt.status !== 'cancelled' && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleStatusUpdate(appt._id, 'cancelled')}
          >
            <XCircle className="h-3.5 w-3.5" />
            Cancel
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-ink">
            My Appointments
          </h1>
          <p className="mt-1 text-sm text-muted">
            Viewings you requested and visitor bookings on your properties.
          </p>
        </div>

        <div className="flex gap-2 rounded-xl border border-sand bg-surface p-1">
          <button
            type="button"
            onClick={() => setTab('requested')}
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
              tab === 'requested'
                ? 'bg-forest text-white'
                : 'text-muted hover:text-ink'
            }`}
          >
            My Requests ({requested.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('received')}
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
              tab === 'received'
                ? 'bg-forest text-white'
                : 'text-muted hover:text-ink'
            }`}
          >
            Visitor Bookings ({received.length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <Skeleton key={n} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : activeList.length === 0 ? (
        <div className="rounded-2xl border border-sand bg-surface p-12 text-center shadow-card">
          <h2 className="font-serif text-2xl font-semibold text-ink">
            No appointments found
          </h2>
          <p className="mt-2 text-sm text-muted">
            Explore properties and reserve a time slot to schedule a site visit.
          </p>
          <Link to="/explore" className="mt-5 inline-block">
            <Button>Explore Properties</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          <section className="space-y-3">
            <h2 className="font-serif text-xl font-semibold text-ink">
              Upcoming ({upcoming.length})
            </h2>
            {upcoming.length === 0 ? (
              <p className="text-sm text-muted">No upcoming appointments.</p>
            ) : (
              upcoming.map((appt) => renderCard(appt, tab === 'received'))
            )}
          </section>

          {past.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-serif text-xl font-semibold text-ink">
                Past &amp; Cancelled ({past.length})
              </h2>
              {past.map((appt) => renderCard(appt, tab === 'received'))}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
