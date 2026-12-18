import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, FileText, ShieldCheck, XCircle } from 'lucide-react';
import { verificationApi } from '../../api/marketplaceApi';
import { getApiErrorMessage } from '../../api/client';
import { AdminNav } from '../../components/layout/AdminNav';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../context/ToastContext';
import { useSEO } from '../../hooks/useSEO';
import type { Property } from '../../types/property';

export function AdminVerificationsPage() {
  useSEO({
    title: 'Property Verification Queue',
    description: 'Review supporting documents and approve or reject Nivaas property verifications.',
  });

  const { showToast } = useToast();
  const [properties, setProperties] = useState<Property[]>([]);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [rejectionNotes, setRejectionNotes] = useState<Record<string, string>>({});

  const loadQueue = () => {
    setLoading(true);
    verificationApi
      .adminList({ status: statusFilter || undefined })
      .then((res) => setProperties(res.properties))
      .catch((err) => showToast(getApiErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadQueue();
  }, [statusFilter]);

  const handleDecision = async (
    propertyId: string,
    decision: 'verified' | 'rejected'
  ) => {
    const reason = rejectionNotes[propertyId]?.trim();
    if (decision === 'rejected' && !reason) {
      showToast('Enter a rejection reason before rejecting.', 'error');
      return;
    }

    try {
      await verificationApi.adminReview(propertyId, {
        decision,
        rejectionReason: reason,
      });
      showToast(`Property verification ${decision}.`, 'success');
      loadQueue();
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-4 font-serif text-3xl font-semibold text-ink">
        Property Verification Queue
      </h1>
      <AdminNav />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter verification status"
          className="rounded-lg border border-sand bg-surface px-3 py-2 text-sm text-ink"
        >
          <option value="pending">Pending Review</option>
          <option value="verified">Verified</option>
          <option value="rejected">Rejected</option>
          <option value="">All Submissions</option>
        </select>
        <p className="text-xs text-muted">
          Nivaas internal verification reviews submitted ownership/agency docs and is separate from government RERA registration.
        </p>
      </div>

      {loading ? (
        <Skeleton className="h-72 w-full rounded-2xl" />
      ) : properties.length === 0 ? (
        <div className="rounded-2xl border border-sand bg-surface p-12 text-center text-sm text-muted">
          No property verification submissions match this filter.
        </div>
      ) : (
        <div className="space-y-4">
          {properties.map((prop) => {
            const v = prop.nivaasVerification;
            return (
              <div
                key={prop._id}
                className="space-y-4 rounded-2xl border border-sand bg-surface p-6 shadow-card"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        tone={
                          v?.status === 'verified'
                            ? 'forest'
                            : v?.status === 'rejected'
                              ? 'danger'
                              : 'terracotta'
                        }
                        className="capitalize"
                      >
                        {v?.status ?? 'unverified'}
                      </Badge>
                      {v?.ownershipType && (
                        <Badge className="capitalize">
                          {v.ownershipType.replace('_', ' ')}
                        </Badge>
                      )}
                      {prop.reraNumber && (
                        <Badge tone="neutral" className="font-mono">
                          RERA: {prop.reraNumber}
                        </Badge>
                      )}
                    </div>
                    <Link
                      to={`/properties/${prop.slug || prop._id}`}
                      className="mt-2 block font-serif text-xl font-semibold text-ink hover:text-terracotta"
                    >
                      {prop.title}
                    </Link>
                    <p className="text-xs text-muted">
                      Submitted by {prop.owner?.name} ({prop.owner?.email}) &bull;{' '}
                      {prop.location.locality}, {prop.location.city}
                    </p>
                  </div>

                  {v?.status === 'verified' && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest">
                      <ShieldCheck className="h-4 w-4" /> Nivaas Verified
                    </span>
                  )}
                </div>

                {v?.submittedNotes && (
                  <p className="rounded-xl bg-canvas p-3 text-xs text-ink">
                    <strong>Applicant Notes:</strong> {v.submittedNotes}
                  </p>
                )}

                {v?.documents && v.documents.length > 0 && (
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
                      Supporting Documents
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {v.documents.map((doc) => (
                        <a
                          key={doc.fileId}
                          href={doc.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-sand bg-canvas px-3 py-1.5 text-xs font-medium text-ink hover:border-terracotta"
                        >
                          <FileText className="h-3.5 w-3.5 text-terracotta" />
                          {doc.name}
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {v?.history && v.history.length > 0 && (
                  <div className="border-t border-sand pt-3">
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted">
                      Verification History
                    </p>
                    <ul className="space-y-1 text-xs text-muted">
                      {v.history.map((h, i) => (
                        <li key={i}>
                          <strong className="capitalize text-ink">{h.status}</strong> —{' '}
                          {h.notes || 'Updated'} (
                          {new Date(h.at).toLocaleDateString('en-IN')})
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {v?.status === 'pending' && (
                  <div className="flex flex-col gap-3 border-t border-sand pt-4 sm:flex-row sm:items-center">
                    <input
                      type="text"
                      value={rejectionNotes[prop._id] ?? ''}
                      onChange={(e) =>
                        setRejectionNotes((prev) => ({
                          ...prev,
                          [prop._id]: e.target.value,
                        }))
                      }
                      placeholder="Rejection reason (required if rejecting)..."
                      className="flex-1 rounded-lg border border-sand bg-canvas px-3 py-2 text-xs text-ink"
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleDecision(prop._id, 'verified')}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Approve Verification
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleDecision(prop._id, 'rejected')}
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
