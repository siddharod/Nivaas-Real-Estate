import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Eye, FileUp, PlusCircle, ShieldCheck, Trash2 } from 'lucide-react';
import { propertiesApi, verificationApi } from '../api/marketplaceApi';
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
    description: 'Manage your listings and Nivaas property verification documents.',
  });

  const { showToast } = useToast();
  const [listings, setListings] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  const [verifyTargetId, setVerifyTargetId] = useState<string | null>(null);
  const [ownershipType, setOwnershipType] = useState<'owner' | 'authorized_agent' | 'builder'>('owner');
  const [submittedNotes, setSubmittedNotes] = useState('');
  const [docFiles, setDocFiles] = useState<File[]>([]);
  const [submittingVerification, setSubmittingVerification] = useState(false);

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

  const handleSubmitVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyTargetId) return;
    if (docFiles.length === 0) {
      showToast('Please attach at least 1 supporting document (PDF, JPG, PNG).', 'error');
      return;
    }

    setSubmittingVerification(true);
    try {
      const fd = new FormData();
      fd.append('ownershipType', ownershipType);
      if (submittedNotes.trim()) fd.append('submittedNotes', submittedNotes.trim());
      for (const file of docFiles) {
        fd.append('documents', file);
      }

      const updated = await verificationApi.submit(verifyTargetId, fd);
      setListings((prev) => prev.map((p) => (p._id === verifyTargetId ? updated : p)));
      setVerifyTargetId(null);
      setDocFiles([]);
      setSubmittedNotes('');
      showToast('Verification submitted for Nivaas review.', 'success');
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Failed to submit verification.'), 'error');
    } finally {
      setSubmittingVerification(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-ink">
            My Listings &amp; Verification
          </h1>
          <p className="mt-1 text-sm text-muted">
            Edit details, submit ownership documents for Nivaas verification, or update availability.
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
          {listings.map((item) => {
            const vStatus = item.nivaasVerification?.status ?? 'unverified';
            const canSubmitVerify = vStatus === 'unverified' || vStatus === 'rejected';
            const isDrawerOpen = verifyTargetId === item._id;

            return (
              <div
                key={item._id}
                className="space-y-4 rounded-2xl border border-sand bg-surface p-5 shadow-card"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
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
                        <Badge
                          tone={item.status === 'active' ? 'forest' : 'neutral'}
                          className="capitalize"
                        >
                          {item.status}
                        </Badge>
                        <Badge
                          tone={
                            vStatus === 'verified'
                              ? 'terracotta'
                              : vStatus === 'rejected'
                                ? 'danger'
                                : 'neutral'
                          }
                          className="capitalize"
                        >
                          Verification: {vStatus}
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
                        {item.location.locality}, {item.location.city} &bull;{' '}
                        {formatINR(item.price)}
                      </p>
                      {vStatus === 'rejected' && item.nivaasVerification?.rejectionReason && (
                        <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                          Rejection reason: {item.nivaasVerification.rejectionReason}
                        </p>
                      )}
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
                    {canSubmitVerify && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setVerifyTargetId(isDrawerOpen ? null : item._id);
                          setDocFiles([]);
                        }}
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        {vStatus === 'rejected' ? 'Resubmit Verification' : 'Verify Listing'}
                      </Button>
                    )}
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

                {isDrawerOpen && (
                  <form
                    onSubmit={handleSubmitVerification}
                    className="space-y-4 rounded-xl border border-sand bg-canvas p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-ink">
                        Submit Documents for Nivaas Verification
                      </p>
                      <span className="text-[11px] text-muted">
                        Separate from official RERA registration
                      </span>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold uppercase text-muted">
                          Capacity
                        </label>
                        <select
                          value={ownershipType}
                          onChange={(e) =>
                            setOwnershipType(
                              e.target.value as 'owner' | 'authorized_agent' | 'builder'
                            )
                          }
                          className="w-full rounded-lg border border-sand bg-surface px-3 py-2 text-sm text-ink"
                        >
                          <option value="owner">Property Owner</option>
                          <option value="authorized_agent">Authorized Agent</option>
                          <option value="builder">Developer / Builder</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-semibold uppercase text-muted">
                          Supporting Docs (Max 3: PDF, JPG, PNG)
                        </label>
                        <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-sand bg-surface px-3 py-2 text-xs text-muted hover:border-terracotta hover:text-ink">
                          <FileUp className="h-4 w-4 text-terracotta" />
                          <span>
                            {docFiles.length > 0
                              ? `${docFiles.length} file(s) selected`
                              : 'Choose title deed / utility bill / authority letter'}
                          </span>
                          <input
                            type="file"
                            multiple
                            accept=".pdf,image/jpeg,image/png,image/webp"
                            onChange={(e) =>
                              setDocFiles(Array.from(e.target.files ?? []).slice(0, 3))
                            }
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    <textarea
                      rows={2}
                      value={submittedNotes}
                      onChange={(e) => setSubmittedNotes(e.target.value)}
                      placeholder="Optional context for the Nivaas verification team..."
                      className="w-full rounded-lg border border-sand bg-surface px-3 py-2 text-sm text-ink"
                    />

                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setVerifyTargetId(null)}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        size="sm"
                        isLoading={submittingVerification}
                      >
                        Submit for Review
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
