import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Map, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { favoritesApi, propertiesApi } from '../api/marketplaceApi';
import { getApiErrorMessage } from '../api/client';
import { PropertyMap } from '../components/map/PropertyMap';
import { PropertyCard } from '../components/property/PropertyCard';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { useSEO } from '../hooks/useSEO';
import type { PaginationMeta } from '../types/auth';
import type {
  FurnishingStatus,
  ListingPurpose,
  PossessionStatus,
  Property,
  PropertyType,
} from '../types/property';

const AMENITY_FILTERS = ['Parking', 'Gym', 'Swimming Pool', '24x7 Security', 'Clubhouse', 'Lift'];

export function ExplorePropertiesPage() {
  useSEO({
    title: 'Explore Properties across India',
    description:
      'Filter verified Indian apartments, villas, plots, and commercial properties by city, locality, budget, BHK, carpet area, and map location.',
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [q, setQ] = useState(searchParams.get('q') ?? '');
  const [city, setCity] = useState(searchParams.get('city') ?? '');
  const [locality, setLocality] = useState(searchParams.get('locality') ?? '');
  const [purpose, setPurpose] = useState<ListingPurpose | ''>(
    (searchParams.get('purpose') as ListingPurpose) ?? ''
  );
  const [propertyType, setPropertyType] = useState<PropertyType | ''>(
    (searchParams.get('propertyType') as PropertyType) ?? ''
  );
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') ?? '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') ?? '');
  const [bhk, setBhk] = useState(searchParams.get('bhk') ?? '');
  const [minCarpetArea, setMinCarpetArea] = useState(searchParams.get('minCarpetArea') ?? '');
  const [furnishing, setFurnishing] = useState<FurnishingStatus | ''>(
    (searchParams.get('furnishing') as FurnishingStatus) ?? ''
  );
  const [possessionStatus, setPossessionStatus] = useState<PossessionStatus | ''>(
    (searchParams.get('possessionStatus') as PossessionStatus) ?? ''
  );
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(
    searchParams.get('amenities') ? searchParams.get('amenities')!.split(',') : []
  );
  const [sort, setSort] = useState<'recent' | 'price_asc' | 'price_desc' | 'relevance'>(
    (searchParams.get('sort') as 'recent' | 'price_asc' | 'price_desc' | 'relevance') || 'recent'
  );
  const [page, setPage] = useState(Number(searchParams.get('page') || 1));

  const [showMap, setShowMap] = useState(true);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: 9,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  const debouncedQ = useDebounce(q, 350);
  const debouncedCity = useDebounce(city, 350);
  const debouncedLocality = useDebounce(locality, 350);

  // Sync URL query params from state
  useEffect(() => {
    const next = new URLSearchParams();
    if (debouncedQ) next.set('q', debouncedQ);
    if (debouncedCity) next.set('city', debouncedCity);
    if (debouncedLocality) next.set('locality', debouncedLocality);
    if (purpose) next.set('purpose', purpose);
    if (propertyType) next.set('propertyType', propertyType);
    if (minPrice) next.set('minPrice', minPrice);
    if (maxPrice) next.set('maxPrice', maxPrice);
    if (bhk) next.set('bhk', bhk);
    if (minCarpetArea) next.set('minCarpetArea', minCarpetArea);
    if (furnishing) next.set('furnishing', furnishing);
    if (possessionStatus) next.set('possessionStatus', possessionStatus);
    if (selectedAmenities.length > 0) next.set('amenities', selectedAmenities.join(','));
    if (sort !== 'recent') next.set('sort', sort);
    if (page > 1) next.set('page', String(page));

    setSearchParams(next, { replace: true });
  }, [
    debouncedQ,
    debouncedCity,
    debouncedLocality,
    purpose,
    propertyType,
    minPrice,
    maxPrice,
    bhk,
    minCarpetArea,
    furnishing,
    possessionStatus,
    selectedAmenities,
    sort,
    page,
    setSearchParams,
  ]);

  const fetchResults = useCallback(async () => {
    setLoading(true);
    try {
      const result = await propertiesApi.search({
        q: debouncedQ,
        city: debouncedCity,
        locality: debouncedLocality,
        purpose,
        propertyType,
        minPrice,
        maxPrice,
        bhk,
        minCarpetArea,
        furnishing,
        possessionStatus,
        amenities: selectedAmenities.join(','),
        sort,
        page,
        limit: 9,
      });
      setProperties(result.properties);
      setMeta(result.meta);
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Failed to load properties.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [
    debouncedQ,
    debouncedCity,
    debouncedLocality,
    purpose,
    propertyType,
    minPrice,
    maxPrice,
    bhk,
    minCarpetArea,
    furnishing,
    possessionStatus,
    selectedAmenities,
    sort,
    page,
    showToast,
  ]);

  useEffect(() => {
    void fetchResults();
  }, [fetchResults]);

  useEffect(() => {
    if (!isAuthenticated) {
      setSavedIds(new Set());
      return;
    }
    favoritesApi
      .getIds()
      .then((ids) => setSavedIds(new Set(ids)))
      .catch(() => undefined);
  }, [isAuthenticated]);

  const handleToggleSave = async (propertyId: string) => {
    if (!isAuthenticated) {
      showToast('Please sign in to save properties.', 'info');
      return;
    }
    try {
      const isNowSaved = await favoritesApi.toggle(propertyId);
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (isNowSaved) next.add(propertyId);
        else next.delete(propertyId);
        return next;
      });
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    }
  };

  const resetFilters = () => {
    setQ('');
    setCity('');
    setLocality('');
    setPurpose('');
    setPropertyType('');
    setMinPrice('');
    setMaxPrice('');
    setBhk('');
    setMinCarpetArea('');
    setFurnishing('');
    setPossessionStatus('');
    setSelectedAmenities([]);
    setSort('recent');
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">
            Nivaas Search
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">
            Explore Properties
          </h1>
          <p className="mt-1 text-sm text-muted">
            {loading
              ? 'Searching verified listings...'
              : `${meta.total} ${meta.total === 1 ? 'residence' : 'residences'} matching your criteria`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={sort}
            onChange={(e) => {
              setPage(1);
              setSort(e.target.value as typeof sort);
            }}
            aria-label="Sort results"
            className="rounded-lg border border-sand bg-surface px-3 py-2 text-sm text-ink focus:border-terracotta focus:outline-none"
          >
            <option value="recent">Recently Added</option>
            <option value="relevance">Relevance &amp; Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          <Button
            variant={showMap ? 'secondary' : 'outline'}
            size="sm"
            onClick={() => setShowMap((prev) => !prev)}
          >
            <Map className="h-4 w-4" />
            {showMap ? 'Hide Map' : 'Show Map'}
          </Button>
        </div>
      </div>

      {/* Filters Panel */}
      <section className="mb-8 space-y-4 rounded-2xl border border-sand bg-surface p-5 shadow-card">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
            <SlidersHorizontal className="h-3.5 w-3.5 text-terracotta" />
            Refine Search
          </span>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-terracotta hover:underline"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filters
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />
            <input
              type="text"
              value={q}
              onChange={(e) => {
                setPage(1);
                setQ(e.target.value);
              }}
              placeholder="Keywords (e.g. Pali Hill, terrace, lake view)"
              className="w-full rounded-lg border border-sand bg-canvas py-2.5 pl-9 pr-3 text-sm text-ink focus:border-terracotta focus:outline-none"
            />
          </div>
          <input
            type="text"
            value={city}
            onChange={(e) => {
              setPage(1);
              setCity(e.target.value);
            }}
            placeholder="City (Mumbai, Pune...)"
            className="w-full rounded-lg border border-sand bg-canvas px-3 py-2.5 text-sm text-ink focus:border-terracotta focus:outline-none"
          />
          <input
            type="text"
            value={locality}
            onChange={(e) => {
              setPage(1);
              setLocality(e.target.value);
            }}
            placeholder="Locality (Indiranagar...)"
            className="w-full rounded-lg border border-sand bg-canvas px-3 py-2.5 text-sm text-ink focus:border-terracotta focus:outline-none"
          />
          <select
            value={purpose}
            onChange={(e) => {
              setPage(1);
              setPurpose(e.target.value as ListingPurpose | '');
            }}
            aria-label="Buy or Rent"
            className="w-full rounded-lg border border-sand bg-canvas px-3 py-2.5 text-sm text-ink focus:border-terracotta focus:outline-none"
          >
            <option value="">Buy &amp; Rent</option>
            <option value="sale">Buy</option>
            <option value="rent">Rent</option>
          </select>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <select
            value={propertyType}
            onChange={(e) => {
              setPage(1);
              setPropertyType(e.target.value as PropertyType | '');
            }}
            aria-label="Property type"
            className="w-full rounded-lg border border-sand bg-canvas px-3 py-2 text-sm text-ink"
          >
            <option value="">All Property Types</option>
            <option value="apartment">Apartment</option>
            <option value="villa">Villa</option>
            <option value="plot">Plot</option>
            <option value="commercial">Commercial</option>
          </select>

          <select
            value={bhk}
            onChange={(e) => {
              setPage(1);
              setBhk(e.target.value);
            }}
            aria-label="BHK"
            className="w-full rounded-lg border border-sand bg-canvas px-3 py-2 text-sm text-ink"
          >
            <option value="">Any BHK</option>
            <option value="1">1 BHK</option>
            <option value="2">2 BHK</option>
            <option value="3">3 BHK</option>
            <option value="4">4 BHK</option>
            <option value="5">5+ BHK</option>
          </select>

          <input
            type="number"
            value={minPrice}
            onChange={(e) => {
              setPage(1);
              setMinPrice(e.target.value);
            }}
            placeholder="Min Price (₹)"
            className="w-full rounded-lg border border-sand bg-canvas px-3 py-2 text-sm text-ink"
          />

          <input
            type="number"
            value={maxPrice}
            onChange={(e) => {
              setPage(1);
              setMaxPrice(e.target.value);
            }}
            placeholder="Max Price (₹)"
            className="w-full rounded-lg border border-sand bg-canvas px-3 py-2 text-sm text-ink"
          />

          <input
            type="number"
            value={minCarpetArea}
            onChange={(e) => {
              setPage(1);
              setMinCarpetArea(e.target.value);
            }}
            placeholder="Min Carpet (sq.ft)"
            className="w-full rounded-lg border border-sand bg-canvas px-3 py-2 text-sm text-ink"
          />

          <select
            value={furnishing}
            onChange={(e) => {
              setPage(1);
              setFurnishing(e.target.value as FurnishingStatus | '');
            }}
            aria-label="Furnishing"
            className="w-full rounded-lg border border-sand bg-canvas px-3 py-2 text-sm text-ink"
          >
            <option value="">Any Furnishing</option>
            <option value="unfurnished">Unfurnished</option>
            <option value="semi-furnished">Semi-Furnished</option>
            <option value="fully-furnished">Fully-Furnished</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {AMENITY_FILTERS.map((amenity) => {
              const active = selectedAmenities.includes(amenity);
              return (
                <button
                  key={amenity}
                  type="button"
                  onClick={() => {
                    setPage(1);
                    setSelectedAmenities((prev) =>
                      prev.includes(amenity)
                        ? prev.filter((a) => a !== amenity)
                        : [...prev, amenity]
                    );
                  }}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'border-forest bg-forest text-white'
                      : 'border-sand bg-canvas text-muted hover:text-ink'
                  }`}
                >
                  {amenity}
                </button>
              );
            })}
          </div>

          <select
            value={possessionStatus}
            onChange={(e) => {
              setPage(1);
              setPossessionStatus(e.target.value as PossessionStatus | '');
            }}
            aria-label="Possession status"
            className="rounded-lg border border-sand bg-canvas px-3 py-1.5 text-xs text-ink"
          >
            <option value="">All Possession</option>
            <option value="ready_to_move">Ready to Move</option>
            <option value="under_construction">Under Construction</option>
          </select>
        </div>
      </section>

      {/* Interactive Map */}
      {showMap && properties.length > 0 && (
        <section className="mb-8">
          <PropertyMap
            properties={properties}
            selectedPropertyId={hoveredId}
            onSelectProperty={(prop) => setHoveredId(prop._id)}
            heightClass="h-80"
          />
        </section>
      )}

      {/* Results Grid */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <Skeleton key={n} className="h-80 w-full rounded-2xl" />
          ))}
        </div>
      ) : properties.length === 0 ? (
        <div className="rounded-2xl border border-sand bg-surface p-12 text-center shadow-card">
          <h2 className="font-serif text-2xl font-semibold text-ink">No properties match your filters</h2>
          <p className="mt-2 text-sm text-muted">
            Try expanding your budget, clearing locality constraints, or resetting all filters.
          </p>
          <Button variant="primary" onClick={resetFilters} className="mt-5">
            Clear All Filters
          </Button>
        </div>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {properties.map((property) => (
              <PropertyCard
                key={property._id}
                property={property}
                isSaved={savedIds.has(property._id)}
                onToggleSave={handleToggleSave}
                onHover={setHoveredId}
              />
            ))}
          </div>

          {meta.totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-3">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <span className="text-sm text-muted">
                Page {meta.page} of {meta.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= meta.totalPages}
                onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
