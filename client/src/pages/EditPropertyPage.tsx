import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { propertiesApi } from '../api/marketplaceApi';
import { getApiErrorMessage } from '../api/client';
import { PropertyForm } from '../components/property/PropertyForm';
import { Skeleton } from '../components/ui/Skeleton';
import { useToast } from '../context/ToastContext';
import { useSEO } from '../hooks/useSEO';
import type { Property } from '../types/property';

export function EditPropertyPage() {
  useSEO({
    title: 'Edit Property Listing',
    description: 'Update your Nivaas property details, pricing, and images.',
  });

  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    propertiesApi
      .getDetail(id, false)
      .then((data) => setProperty(data.property))
      .catch((err) => showToast(getApiErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [id, showToast]);

  const handleUpdate = async (formData: FormData) => {
    if (!property) return;
    try {
      const updated = await propertiesApi.update(property._id, formData);
      showToast('Property updated successfully.', 'success');
      navigate(`/properties/${updated.slug || updated._id}`);
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Failed to update listing.'), 'error');
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 px-4 py-10">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center text-sm text-muted">
        Listing could not be loaded for editing.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">
          Manage Listing
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">
          Edit Property
        </h1>
      </div>
      <PropertyForm
        initialProperty={property}
        onSubmitForm={handleUpdate}
        submitLabel="Save Listing Changes"
      />
    </div>
  );
}
