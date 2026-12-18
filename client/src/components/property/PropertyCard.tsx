import { Link } from 'react-router-dom';
import {
  BedDouble,
  Car,
  Heart,
  MapPin,
  Maximize2,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { useCompare } from '../../context/CompareContext';
import type { Property } from '../../types/property';
import { formatINR } from '../../utils/currency';
import { Badge } from '../ui/Badge';

interface PropertyCardProps {
  property: Property;
  isSaved?: boolean;
  onToggleSave?: (propertyId: string) => void;
  onHover?: (propertyId: string | null) => void;
}

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80';

export function PropertyCard({
  property,
  isSaved = false,
  onToggleSave,
  onHover,
}: PropertyCardProps) {
  const { isInCompare, toggleCompare } = useCompare();
  const inCompare = isInCompare(property._id);
  const coverImage = property.images?.[0]?.url || FALLBACK_IMAGE;

  return (
    <article
      onMouseEnter={() => onHover?.(property._id)}
      onMouseLeave={() => onHover?.(null)}
      className="group flex flex-col overflow-hidden rounded-2xl border border-sand bg-surface shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-elevated"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-subtle">
        <Link to={`/properties/${property.slug || property._id}`} className="block h-full w-full">
          <img
            src={coverImage}
            alt={property.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Badge tone={property.purpose === 'sale' ? 'forest' : 'terracotta'}>
            {property.purpose === 'sale' ? 'For Sale' : 'For Rent'}
          </Badge>
          {property.possessionStatus === 'ready_to_move' ? (
            <Badge tone="neutral">Ready to Move</Badge>
          ) : (
            <Badge tone="neutral">Under Construction</Badge>
          )}
        </div>

        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleCompare(property._id)}
            aria-label={inCompare ? 'Remove from comparison' : 'Add to comparison'}
            title={inCompare ? 'In Compare' : 'Compare'}
            className={`rounded-full border p-2 backdrop-blur-sm transition-colors ${
              inCompare
                ? 'border-forest bg-forest text-white'
                : 'border-white/40 bg-surface/90 text-ink hover:bg-surface'
            }`}
          >
            <Scale className="h-3.5 w-3.5" />
          </button>
          {onToggleSave && (
            <button
              type="button"
              onClick={() => onToggleSave(property._id)}
              aria-label={isSaved ? 'Remove from saved properties' : 'Save property'}
              title={isSaved ? 'Saved' : 'Save'}
              className={`rounded-full border p-2 backdrop-blur-sm transition-colors ${
                isSaved
                  ? 'border-terracotta bg-terracotta text-white'
                  : 'border-white/40 bg-surface/90 text-ink hover:bg-surface'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-serif text-2xl font-semibold text-ink">
              {formatINR(property.price)}
              {property.purpose === 'rent' && (
                <span className="font-sans text-xs font-normal text-muted"> /month</span>
              )}
            </p>
            {property.pricePerSqFt > 0 && (
              <span className="font-mono text-xs text-muted">
                ₹{property.pricePerSqFt.toLocaleString('en-IN')}/sq.ft
              </span>
            )}
          </div>

          <Link
            to={`/properties/${property.slug || property._id}`}
            className="mt-2 block font-serif text-lg font-medium leading-snug text-ink transition-colors group-hover:text-terracotta"
          >
            {property.title}
          </Link>

          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-terracotta" />
            <span className="truncate">
              {property.location.locality}, {property.location.city}
            </span>
          </p>
        </div>

        <div className="mt-4 border-t border-sand pt-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink/85">
            <span className="inline-flex items-center gap-1">
              <BedDouble className="h-3.5 w-3.5 text-muted" />
              {property.specs.bhk > 0 ? `${property.specs.bhk} BHK` : property.propertyType}
            </span>
            <span className="inline-flex items-center gap-1">
              <Maximize2 className="h-3.5 w-3.5 text-muted" />
              {property.specs.carpetArea.toLocaleString('en-IN')} sq.ft
            </span>
            <span className="inline-flex items-center gap-1">
              <Car className="h-3.5 w-3.5 text-muted" />
              {property.specs.parking} Parking
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between text-[11px] text-muted">
            <span className="capitalize">{property.specs.furnishing}</span>
            <div className="flex items-center gap-2">
              {property.nivaasVerification?.status === 'verified' && (
                <span
                  title="Nivaas internal document verification complete (separate from RERA)"
                  className="inline-flex items-center gap-1 font-semibold text-terracotta"
                >
                  <ShieldCheck className="h-3 w-3" />
                  Nivaas Verified
                </span>
              )}
              {property.reraNumber && (
                <span className="inline-flex items-center gap-1 font-mono text-forest">
                  <ShieldCheck className="h-3 w-3" />
                  RERA
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
