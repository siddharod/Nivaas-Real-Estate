import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Scale, Trash2, X } from 'lucide-react';
import { compareApi } from '../api/marketplaceApi';
import { getApiErrorMessage } from '../api/client';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { useCompare } from '../context/CompareContext';
import { useToast } from '../context/ToastContext';
import { useSEO } from '../hooks/useSEO';
import type { Property } from '../types/property';
import { formatINR } from '../utils/currency';

export function ComparePropertiesPage() {
  useSEO({
    title: 'Compare Properties',
    description: 'Side-by-side comparison of up to three shortlisted Indian properties on Nivaas.',
  });

  const { compareIds, removeFromCompare, clearCompare } = useCompare();
  const { showToast } = useToast();

  const [properties, setProperties] = useState<Property[]>([]);
  const [highlights, setHighlights] = useState<{
    lowestPriceId: string;
    largestAreaId: string;
    bestValuePerSqFtId: string;
    allAmenities: string[];
  } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (compareIds.length === 0) {
      setProperties([]);
      setHighlights(null);
      return;
    }
    setLoading(true);
    compareApi
      .fetch(compareIds)
      .then((res) => {
        setProperties(res.properties);
        setHighlights(res.highlights);
      })
      .catch((err) => showToast(getApiErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [compareIds, showToast]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">
            Decision Matrix
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">
            Compare Properties ({properties.length}/3)
          </h1>
          <p className="mt-1 text-sm text-muted">
            Meaningful value and specification advantages are highlighted automatically.
          </p>
        </div>

        {properties.length > 0 && (
          <Button variant="outline" size="sm" onClick={clearCompare}>
            <Trash2 className="h-4 w-4" />
            Clear All
          </Button>
        )}
      </div>

      {loading ? (
        <Skeleton className="h-96 w-full rounded-2xl" />
      ) : properties.length === 0 ? (
        <div className="rounded-2xl border border-sand bg-surface p-12 text-center shadow-card">
          <Scale className="mx-auto h-10 w-10 text-terracotta" />
          <h2 className="mt-3 font-serif text-2xl font-semibold text-ink">
            Your comparison tray is empty
          </h2>
          <p className="mt-2 text-sm text-muted">
            Select up to 3 listings using the scale icon on any property card to compare them side by side.
          </p>
          <Link to="/explore" className="mt-5 inline-block">
            <Button>Explore Properties</Button>
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-sand bg-surface shadow-card">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-sand bg-canvas">
                <th className="w-48 p-5 font-sans text-xs font-semibold uppercase tracking-wider text-muted">
                  Attribute
                </th>
                {properties.map((prop) => (
                  <th key={prop._id} className="p-5 align-top">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/properties/${prop.slug || prop._id}`}
                        className="font-serif text-lg font-semibold text-ink hover:text-terracotta"
                      >
                        {prop.title}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCompare(prop._id)}
                        aria-label={`Remove ${prop.title}`}
                        className="rounded p-1 text-muted hover:text-red-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-sand">
              <tr>
                <td className="p-4 font-semibold text-muted">Price</td>
                {properties.map((prop) => (
                  <td key={prop._id} className="p-4">
                    <span className="font-serif text-xl font-semibold text-ink">
                      {formatINR(prop.price)}
                    </span>
                    {highlights?.lowestPriceId === prop._id && properties.length > 1 && (
                      <Badge tone="forest" className="ml-2">
                        Lowest Price
                      </Badge>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-muted">Price / sq.ft</td>
                {properties.map((prop) => (
                  <td key={prop._id} className="p-4 font-mono">
                    ₹{prop.pricePerSqFt.toLocaleString('en-IN')}
                    {highlights?.bestValuePerSqFtId === prop._id && properties.length > 1 && (
                      <Badge tone="forest" className="ml-2 font-sans">
                        Best Value
                      </Badge>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-muted">Property Type</td>
                {properties.map((prop) => (
                  <td key={prop._id} className="p-4 capitalize">
                    {prop.propertyType} ({prop.purpose})
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-muted">Location</td>
                {properties.map((prop) => (
                  <td key={prop._id} className="p-4">
                    {prop.location.locality}, {prop.location.city}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-muted">BHK &amp; Bathrooms</td>
                {properties.map((prop) => (
                  <td key={prop._id} className="p-4">
                    {prop.specs.bhk > 0 ? `${prop.specs.bhk} BHK` : 'N/A'} &bull;{' '}
                    {prop.specs.bathrooms} Bathrooms
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-muted">Carpet Area</td>
                {properties.map((prop) => (
                  <td key={prop._id} className="p-4">
                    {prop.specs.carpetArea.toLocaleString('en-IN')} sq.ft
                    {highlights?.largestAreaId === prop._id && properties.length > 1 && (
                      <Badge tone="terracotta" className="ml-2">
                        Spacious
                      </Badge>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-muted">Furnishing</td>
                {properties.map((prop) => (
                  <td key={prop._id} className="p-4 capitalize">
                    {prop.specs.furnishing}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-muted">Parking</td>
                {properties.map((prop) => (
                  <td key={prop._id} className="p-4">
                    {prop.specs.parking} Covered/Open Slots
                  </td>
                ))}
              </tr>
              {(highlights?.allAmenities ?? []).map((amenity) => (
                <tr key={amenity}>
                  <td className="p-4 text-xs font-medium text-muted">{amenity}</td>
                  {properties.map((prop) => {
                    const has = prop.amenities.includes(amenity);
                    return (
                      <td key={prop._id} className="p-4">
                        {has ? (
                          <Check className="h-4 w-4 text-forest" />
                        ) : (
                          <span className="text-xs text-muted">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
