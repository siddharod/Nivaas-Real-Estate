import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardApi } from '../api/marketplaceApi';
import { getApiErrorMessage } from '../api/client';
import { PropertyCard } from '../components/property/PropertyCard';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { useToast } from '../context/ToastContext';
import { useSEO } from '../hooks/useSEO';
import type { Property } from '../types/property';

export function RecentlyViewedPage() {
  useSEO({
    title: 'Recently Viewed Properties',
    description: 'Revisit properties you recently explored on Nivaas.',
  });

  const { showToast } = useToast();
  const [properties, setProperties] = useState<Array<Property & { viewedAt: string }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi
      .getRecentlyViewed()
      .then(setProperties)
      .catch((err) => showToast(getApiErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-semibold text-ink">Recently Viewed</h1>
        <p className="mt-1 text-sm text-muted">
          Listings you inspected recently while signed in.
        </p>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-80 rounded-2xl" />
          ))}
        </div>
      ) : properties.length === 0 ? (
        <div className="rounded-2xl border border-sand bg-surface p-12 text-center shadow-card">
          <h2 className="font-serif text-2xl font-semibold text-ink">
            No browsing history yet
          </h2>
          <p className="mt-2 text-sm text-muted">
            Open any property detail page to automatically keep track of it here.
          </p>
          <Link to="/explore" className="mt-5 inline-block">
            <Button>Browse Properties</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {properties.map((prop) => (
            <PropertyCard key={prop._id} property={prop} />
          ))}
        </div>
      )}
    </div>
  );
}
