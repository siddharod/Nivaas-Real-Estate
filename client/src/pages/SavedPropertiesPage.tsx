import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { favoritesApi } from '../api/marketplaceApi';
import { getApiErrorMessage } from '../api/client';
import { PropertyCard } from '../components/property/PropertyCard';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { useToast } from '../context/ToastContext';
import { useSEO } from '../hooks/useSEO';
import type { Property } from '../types/property';

export function SavedPropertiesPage() {
  useSEO({
    title: 'Saved Properties',
    description: 'Your shortlisted homes and commercial properties on Nivaas.',
  });

  const { showToast } = useToast();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    favoritesApi
      .list()
      .then(setProperties)
      .catch((err) => showToast(getApiErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  const handleUnsave = async (propertyId: string) => {
    try {
      await favoritesApi.toggle(propertyId);
      setProperties((prev) => prev.filter((p) => p._id !== propertyId));
      showToast('Removed from saved properties.', 'info');
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-semibold text-ink">Saved Properties</h1>
        <p className="mt-1 text-sm text-muted">
          Your personal shortlist of residences across Nivaas.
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
            No saved properties yet
          </h2>
          <p className="mt-2 text-sm text-muted">
            Tap the heart icon on any listing to save it here for quick comparison.
          </p>
          <Link to="/explore" className="mt-5 inline-block">
            <Button>Explore Properties</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {properties.map((prop) => (
            <PropertyCard
              key={prop._id}
              property={prop}
              isSaved
              onToggleSave={handleUnsave}
            />
          ))}
        </div>
      )}
    </div>
  );
}
