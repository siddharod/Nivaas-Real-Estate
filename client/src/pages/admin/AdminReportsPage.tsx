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
import type { ReportItem } from '../../types/property';

export function AdminReportsPage() {
  useSEO({
    title: 'Reported Listings',
    description: 'Review and resolve flagged property reports on Nivaas.',
  });

  const { showToast } = useToast();
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    adminApi
      .listReports({})
      .then((res) => setReports(res.reports))
      .catch((err) => showToast(getApiErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleResolve = async (
    id: string,
    status: 'resolved' | 'dismissed',
    archiveProperty = false
  ) => {
    try {
      await adminApi.resolveReport(id, { status, archiveProperty });
      showToast(`Report marked as ${status}.`, 'success');
      load();
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-4 font-serif text-3xl font-semibold text-ink">
        Reported Listings
      </h1>
      <AdminNav />

      {loading ? (
        <Skeleton className="h-72 w-full rounded-2xl" />
      ) : reports.length === 0 ? (
        <div className="rounded-2xl border border-sand bg-surface p-10 text-center text-sm text-muted">
          No reported listings in the queue.
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <div
              key={report._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-sand bg-surface p-5 shadow-card sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge
                    tone={
                      report.status === 'open'
                        ? 'danger'
                        : report.status === 'resolved'
                          ? 'forest'
                          : 'neutral'
                    }
                    className="capitalize"
                  >
                    {report.status}
                  </Badge>
                  <span className="text-xs font-semibold capitalize text-terracotta">
                    {report.reason.replace('_', ' ')}
                  </span>
                </div>
                {report.property && (
                  <Link
                    to={`/properties/${report.property.slug || report.property._id}`}
                    className="block font-serif text-lg font-semibold text-ink hover:text-terracotta"
                  >
                    {report.property.title}
                  </Link>
                )}
                <p className="text-sm text-ink/90">{report.details}</p>
              </div>

              {report.status === 'open' && (
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleResolve(report._id, 'dismissed')}
                  >
                    Dismiss
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleResolve(report._id, 'resolved', false)}
                  >
                    Resolve
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => handleResolve(report._id, 'resolved', true)}
                  >
                    Resolve &amp; Archive Listing
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
