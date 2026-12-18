import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BellRing, ExternalLink, Search, Trash2 } from 'lucide-react';
import { savedSearchApi } from '../api/marketplaceApi';
import { getApiErrorMessage } from '../api/client';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { useToast } from '../context/ToastContext';
import { useSEO } from '../hooks/useSEO';
import type { SavedSearchItem } from '../types/property';
import { formatINR } from '../utils/currency';

export function SavedSearchesPage() {
  useSEO({
    title: 'Saved Searches & Smart Alerts',
    description: 'Manage your saved property search filters and automated email/in-app alerts.',
  });

  const { showToast } = useToast();
  const [searches, setSearches] = useState<SavedSearchItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    savedSearchApi
      .list()
      .then(setSearches)
      .catch((err) => showToast(getApiErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  const handleToggle = async (
    item: SavedSearchItem,
    field: 'notificationsEnabled' | 'emailAlertsEnabled'
  ) => {
    try {
      const updated = await savedSearchApi.update(item._id, {
        [field]: !item[field],
      });
      setSearches((prev) => prev.map((s) => (s._id === item._id ? updated : s)));
      showToast('Alert setting updated.', 'success');
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await savedSearchApi.remove(id);
      setSearches((prev) => prev.filter((s) => s._id !== id));
      showToast('Saved search deleted.', 'info');
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    }
  };

  const buildExploreUrl = (item: SavedSearchItem) => {
    const params = new URLSearchParams();
    const f = item.filters;
    if (f.q) params.set('q', f.q);
    if (f.city) params.set('city', f.city);
    if (f.locality) params.set('locality', f.locality);
    if (f.purpose) params.set('purpose', f.purpose);
    if (f.propertyType) params.set('propertyType', f.propertyType);
    if (f.minPrice) params.set('minPrice', String(f.minPrice));
    if (f.maxPrice) params.set('maxPrice', String(f.maxPrice));
    if (f.bhk) params.set('bhk', String(f.bhk));
    if (f.minCarpetArea) params.set('minCarpetArea', String(f.minCarpetArea));
    if (f.furnishing) params.set('furnishing', f.furnishing);
    if (f.possessionStatus) params.set('possessionStatus', f.possessionStatus);
    if (f.amenities?.length) params.set('amenities', f.amenities.join(','));
    return `/explore?${params.toString()}`;
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-ink">
            Saved Searches &amp; Smart Alerts
          </h1>
          <p className="mt-1 text-sm text-muted">
            Receive automatic notifications and emails when new properties match your criteria.
          </p>
        </div>
        <Link to="/explore">
          <Button>
            <Search className="h-4 w-4" /> Create on Explore
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <Skeleton key={n} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : searches.length === 0 ? (
        <div className="rounded-2xl border border-sand bg-surface p-12 text-center shadow-card">
          <BellRing className="mx-auto h-10 w-10 text-terracotta" />
          <h2 className="mt-3 font-serif text-2xl font-semibold text-ink">
            No saved searches yet
          </h2>
          <p className="mt-2 text-sm text-muted">
            Filter listings on the Explore page and click &ldquo;Save Search &amp; Alerts&rdquo; to track new matches automatically.
          </p>
          <Link to="/explore" className="mt-5 inline-block">
            <Button>Go to Explore</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {searches.map((item) => (
            <div
              key={item._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-sand bg-surface p-5 shadow-card sm:flex-row sm:items-center"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif text-xl font-semibold text-ink">
                    {item.name}
                  </h2>
                  <Badge tone={item.notificationsEnabled ? 'forest' : 'neutral'}>
                    {item.notificationsEnabled ? 'Alerts Active' : 'Paused'}
                  </Badge>
                </div>

                <div className="flex flex-wrap gap-1.5 text-xs">
                  {item.filters.purpose && (
                    <Badge tone="terracotta" className="capitalize">
                      {item.filters.purpose}
                    </Badge>
                  )}
                  {item.filters.city && <Badge>{item.filters.city}</Badge>}
                  {item.filters.locality && <Badge>{item.filters.locality}</Badge>}
                  {item.filters.propertyType && (
                    <Badge className="capitalize">{item.filters.propertyType}</Badge>
                  )}
                  {item.filters.bhk && <Badge>{item.filters.bhk} BHK</Badge>}
                  {item.filters.maxPrice && (
                    <Badge>Max {formatINR(item.filters.maxPrice)}</Badge>
                  )}
                </div>

                <div className="flex flex-wrap gap-4 pt-1 text-xs text-muted">
                  <label className="flex cursor-pointer items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={item.notificationsEnabled}
                      onChange={() => handleToggle(item, 'notificationsEnabled')}
                    />
                    In-app notifications
                  </label>
                  <label className="flex cursor-pointer items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={item.emailAlertsEnabled}
                      onChange={() => handleToggle(item, 'emailAlertsEnabled')}
                    />
                    Email alerts
                  </label>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link to={buildExploreUrl(item)}>
                  <Button size="sm" variant="outline">
                    <ExternalLink className="h-3.5 w-3.5" />
                    Run Search
                  </Button>
                </Link>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => handleDelete(item._id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
