import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/marketplaceApi';
import { getApiErrorMessage } from '../../api/client';
import { AdminNav } from '../../components/layout/AdminNav';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../context/ToastContext';
import { useSEO } from '../../hooks/useSEO';
import type { Property, PropertyStatus } from '../../types/property';
import { formatINR } from '../../utils/currency';

export function AdminPropertiesPage() {
  useSEO({
    title: 'Manage Properties',
    description: 'Moderate property listings and featured highlights on Nivaas.',
  });

  const { showToast } = useToast();
  const [properties, setProperties] = useState<Property[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    adminApi
      .listProperties({ status: statusFilter || undefined })
      .then((res) => setProperties(res.properties))
      .catch((err) => showToast(getApiErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [statusFilter]);

  const handleModerate = async (
    id: string,
    payload: { status?: PropertyStatus; isFeatured?: boolean }
  ) => {
    try {
      const updated = await adminApi.moderateProperty(id, payload);
      setProperties((prev) => prev.map((p) => (p._id === id ? { ...p, ...updated } : p)));
      showToast('Property moderation updated.', 'success');
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-4 font-serif text-3xl font-semibold text-ink">
        Manage Properties
      </h1>
      <AdminNav />

      <div className="mb-6 flex items-center gap-3">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-sand bg-surface px-3 py-2 text-sm text-ink"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="rejected">Rejected</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {loading ? (
        <Skeleton className="h-72 w-full rounded-2xl" />
      ) : (
        <div className="space-y-3">
          {properties.map((prop) => (
            <div
              key={prop._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-sand bg-surface p-5 shadow-card sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    tone={prop.status === 'active' ? 'forest' : 'neutral'}
                    className="capitalize"
                  >
                    {prop.status}
                  </Badge>
                  {prop.isFeatured && <Badge tone="terracotta">Featured</Badge>}
                </div>
                <Link
                  to={`/properties/${prop.slug || prop._id}`}
                  className="mt-1 block font-serif text-lg font-semibold text-ink hover:text-terracotta"
                >
                  {prop.title}
                </Link>
                <p className="text-xs text-muted">
                  {prop.location.locality}, {prop.location.city} &bull; {formatINR(prop.price)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={prop.status}
                  onChange={(e) =>
                    handleModerate(prop._id, {
                      status: e.target.value as PropertyStatus,
                    })
                  }
                  className="rounded-lg border border-sand bg-canvas px-2.5 py-1.5 text-xs"
                >
                  <option value="pending">Pending</option>
                  <option value="active">Active</option>
                  <option value="rejected">Rejected</option>
                  <option value="archived">Archived</option>
                </select>
                <Button
                  size="sm"
                  variant={prop.isFeatured ? 'primary' : 'outline'}
                  onClick={() =>
                    handleModerate(prop._id, { isFeatured: !prop.isFeatured })
                  }
                >
                  {prop.isFeatured ? 'Unfeature' : 'Feature'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
