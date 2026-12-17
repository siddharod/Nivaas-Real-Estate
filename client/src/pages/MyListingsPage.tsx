import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Eye, PlusCircle, Trash2 } from 'lucide-react';
import { propertiesApi } from '../api/marketplaceApi';
import { getApiErrorMessage } from '../api/client';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { useToast } from '../context/ToastContext';
import { useSEO } from '../hooks/useSEO';
import type { Property } from '../types/property';
import { formatINR } from '../utils/currency';

export function MyListingsPage() {
  useSEO({
    title: 'My Property Listings',
    description: 'Manage your active, sold, rented, or pending listings on Nivaas.',
  });

  const { showToast } = useToast();
  const [listings, setListings] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    propertiesApi
      .getMyListings()
      .then(setListings)
      .catch((err) => showToast(getApiErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this property listing permanently?')) return;
    try {
      await propertiesApi.remove(id);
      setListings((prev) => prev.filter((item) => item._id !== id));
      showToast('Property listing deleted.', 'info');
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    const fd = new FormData();
    fd.append('status', status);
    try {
      const updated = await propertiesApi.update(id, fd);
      setListings((prev) => prev.map((p) => (p._id === id ? updated : p)));
      showToast(`Listing marked as ${status}.`, 'success');
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-ink">My Listings</h1>
          <p className="mt-1 text-sm text-muted">
            Edit details, track views, or update availability status.
          </p>
        </div>
        <Link to="/properties/create">
          <Button>
            <PlusCircle className="h-4 w-4" />
            New Listing
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="rounded-2xl border border-sand bg-surface p-12 text-center shadow-card">
          <h2 className="font-serif text-2xl font-semibold text-ink">No listings yet</h2>
          <p className="mt-2 text-sm text-muted">
            Publish your first residential or commercial property on Nivaas.
          </p>
          <Link to="/properties/create" className="mt-5 inline-block">
            <Button>Create Property Listing</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {listings.map((item) => (
            <div
              key={item._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-sand bg-surface p-5 shadow-card sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-4">
                <img
                  src={
                    item.images?.[0]?.url ||
                    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=300&q=70'
                  }
                  alt={item.title}
                  className="h-20 w-28 rounded-xl object-cover"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={item.status === 'active' ? 'forest' : 'neutral'} className="capitalize">
                      {item.status}
                    </Badge>
                    <span className="text-xs text-muted">
                      {item.viewsCount} views
                    </span>
                  </div>
                  <Link
                    to={`/properties/${item.slug || item._id}`}
                    className="mt-1 block font-serif text-lg font-semibold text-ink hover:text-terracotta"
                  >
                    {item.title}
                  </Link>
                  <p className="text-xs text-muted">
                    {item.location.locality}, {item.location.city} &bull; {formatINR(item.price)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={item.status}
                  onChange={(e) => handleStatusChange(item._id, e.target.value)}
                  aria-label="Listing status"
                  className="rounded-lg border border-sand bg-canvas px-2.5 py-1.5 text-xs text-ink"
                >
                  <option value="active">Active</option>
                  <option value="sold">Sold</option>
                  <option value="rented">Rented</option>
                  <option value="archived">Archived</option>
                </select>
                <Link to={`/properties/${item.slug || item._id}`}>
                  <Button variant="outline" size="sm">
                    <Eye className="h-3.5 w-3.5" />
                    View
                  </Button>
                </Link>
                <Link to={`/properties/edit/${item._id}`}>
                  <Button variant="outline" size="sm">
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                </Link>
                <Button variant="danger" size="sm" onClick={() => handleDelete(item._id)}>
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
