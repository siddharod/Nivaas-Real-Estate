import { useNavigate } from 'react-router-dom';
import { propertiesApi } from '../api/marketplaceApi';
import { getApiErrorMessage } from '../api/client';
import { PropertyForm } from '../components/property/PropertyForm';
import { useToast } from '../context/ToastContext';
import { useSEO } from '../hooks/useSEO';

export function CreatePropertyPage() {
  useSEO({
    title: 'List a Property',
    description: 'Publish a verified property listing on Nivaas with photos and specifications.',
  });

  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleCreate = async (formData: FormData) => {
    try {
      const property = await propertiesApi.create(formData);
      showToast('Property listing published successfully.', 'success');
      navigate(`/properties/${property.slug || property._id}`);
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Failed to create listing.'), 'error');
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">
          Nivaas Studio
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">
          Publish a Property Listing
        </h1>
        <p className="mt-1 text-sm text-muted">
          Provide accurate carpet area, RERA details, and up to four crisp photographs.
        </p>
      </div>
      <PropertyForm onSubmitForm={handleCreate} submitLabel="Publish Listing" />
    </div>
  );
}
