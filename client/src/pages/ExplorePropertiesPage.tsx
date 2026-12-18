import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BookmarkPlus,
  Compass,
  Map as MapIcon,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { favoritesApi, propertiesApi, savedSearchApi } from '../api/marketplaceApi';
import { getApiErrorMessage } from '../api/client';
import { PropertyMap, type MapBounds } from '../components/map/PropertyMap';
import { PropertyCard } from '../components/property/PropertyCard';
import { Badge } from '../components/ui/Badge';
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
import { formatINR } from '../utils/currency';

const AMENITY_FILTERS = ['Parking', 'Gym', 'Swimming Pool', '24x7 Security', 'Clubhouse', 'Lift'];

export function ExplorePropertiesPage() {
  useSEO({
    title: 'Explore Properties across India',
    description:
      'Filter verified Indian apartments, villas, plots, and commercial properties by city, locality, budget, BHK, carpet area, and interactive map bounds.',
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
  const [verifiedOnly, setVerifiedOnly] = useState<'true' | ''>(
    searchParams.get('verifiedOnly') === 'true' ? 'true' : ''
  );
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(
    searchParams.get('amenities') ? searchParams.get('amenities')!.split(',') : []
  );
  const [sort, setSort] = useState<'recent' | 'price_asc' | 'price_desc' | 'relevance'>(
    (searchParams.get('sort') as 'recent' | 'price_asc' | 'price_desc' | 'relevance') || 'recent'
  );
  const [page, setPage] = useState(Number(searchParams.get('page') || 1));

  // Map discovery state
  const [showMap, setShowMap] = useState(true);
  const [searchByMapBounds, setSearchByMapBounds] = useState(false);
  const [mapBounds, setMapBounds] = useState<MapBounds | null>(null);
  const [pendingBounds, setPendingBounds] = useState<MapBounds | null>(null);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Results & Save Search modal state
  const [properties, setProperties] = useState<Property[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [searchName, setSearchName] = useState('');
  const [savingSearch, setSavingSearch] = useState(false);

  const lastWrittenSearchRef = useRef<string>(searchParams.toString());

  // React to external URL navigation (e.g. clicking Buy/Rent in Navbar while already on /explore)
  useEffect(() => {
    const incoming = searchParams.toString();
    if (incoming === lastWrittenSearchRef.current) return;
    lastWrittenSearchRef.current = incoming;

    setQ(searchParams.get('q') ?? '');
    setCity(searchParams.get('city') ?? '');
    setLocality(searchParams.get('locality') ?? '');
    setPurpose((searchParams.get('purpose') as ListingPurpose) ?? '');
    setPropertyType((searchParams.get('propertyType') as PropertyType) ?? '');
    setMinPrice(searchParams.get('minPrice') ?? '');
    setMaxPrice(searchParams.get('maxPrice') ?? '');
    setBhk(searchParams.get('bhk') ?? '');
    setMinCarpetArea(searchParams.get('minCarpetArea') ?? '');
    setFurnishing((searchParams.get('furnishing') as FurnishingStatus) ?? '');
    setPossessionStatus((searchParams.get('possessionStatus') as PossessionStatus) ?? '');
    setVerifiedOnly(searchParams.get('verifiedOnly') === 'true' ? 'true' : '');
    setSelectedAmenities(
      searchParams.get('amenities') ? searchParams.get('amenities')!.split(',') : []
    );
    setSort(
      (searchParams.get('sort') as 'recent' | 'price_asc' | 'price_desc' | 'relevance') || 'recent'
    );
    setPage(Number(searchParams.get('page') || 1));
  }, [searchParams]);

  const debouncedQ = useDebounce(q, 350);
  const debouncedCity = useDebounce(city, 350);
  const debouncedLocality = useDebounce(locality, 350);

  // Sync URL query params from local filter state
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
    if (verifiedOnly) next.set('verifiedOnly', verifiedOnly);
    if (selectedAmenities.length > 0) next.set('amenities', selectedAmenities.join(','));
    if (sort !== 'recent') next.set('sort', sort);
    if (page > 1) next.set('page', String(page));

    const nextStr = next.toString();
    if (nextStr !== lastWrittenSearchRef.current) {
      lastWrittenSearchRef.current = nextStr;
      setSearchParams(next, { replace: true });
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
    verifiedOnly,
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
        verifiedOnly,
        amenities: selectedAmenities.join(','),
        sort,
        page,
        limit: 12,
        ...(searchByMapBounds && mapBounds ? mapBounds : {}),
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
    verifiedOnly,
    selectedAmenities,
    sort,
    page,
    searchByMapBounds,
    mapBounds,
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

  const handleMapBoundsChange = useCallback(
    (bounds: MapBounds) => {
      setPendingBounds(bounds);
      if (searchByMapBounds) {
        setPage(1);
        setMapBounds(bounds);
      }
    },
    [searchByMapBounds]
  );

  const applyPendingAreaSearch = () => {
    if (!pendingBounds) return;
    setSearchByMapBounds(true);
    setMapBounds(pendingBounds);
    setPage(1);
  };

  const clearAreaSearch = () => {
    setSearchByMapBounds(false);
    setMapBounds(null);
    setPendingBounds(null);
    setPage(1);
  };

  const handleSaveSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Sign in to save searches and receive smart alerts.', 'info');
      return;
    }
    setSavingSearch(true);
    try {
      await savedSearchApi.create({
        name:
          searchName.trim() ||
          `${bhk ? `${bhk} BHK ` : ''}${city || 'India'} ${purpose || 'Homes'}`.trim(),
        filters: {
          q: debouncedQ || undefined,
          city: debouncedCity || undefined,
          locality: debouncedLocality || undefined,
          purpose: purpose || undefined,
          propertyType: propertyType || undefined,
          minPrice: minPrice ? Number(minPrice) : undefined,
          maxPrice: maxPrice ? Number(maxPrice) : undefined,
          bhk: bhk ? Number(bhk) : undefined,
          minCarpetArea: minCarpetArea ? Number(minCarpetArea) : undefined,
          furnishing: furnishing || undefined,
          possessionStatus: possessionStatus || undefined,
          amenities: selectedAmenities.length > 0 ? selectedAmenities : undefined,
        },
        notificationsEnabled: true,
        emailAlertsEnabled: true,
      });
      setSaveModalOpen(false);
      setSearchName('');
      showToast('Search saved! Smart alerts are active.', 'success');
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    } finally {
      setSavingSearch(false);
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
    setVerifiedOnly('');
    setSelectedAmenities([]);
    setSort('recent');
    clearAreaSearch();
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">
            Nivaas Discovery
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">
            Explore Properties
          </h1>
          <p className="mt-1 text-sm text-muted">
            {loading
              ? 'Searching verified listings...'
              : `${meta.total} ${meta.total === 1 ? 'residence' : 'residences'} matching your criteria`}
            {searchByMapBounds && ' (within selected map bounds)'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (!isAuthenticated) {
                showToast('Please sign in to save searches.', 'info');
                return;
              }
              setSaveModalOpen((p) => !p);
            }}
          >
            <BookmarkPlus className="h-4 w-4 text-terracotta" />
            Save Search &amp; Alerts
          </Button>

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
            <MapIcon className="h-4 w-4" />
            {showMap ? 'Hide Map' : 'Split Map View'}
          </Button>
        </div>
      </div>

      {/* Save Search Modal / Inline Panel */}
      {saveModalOpen && (
        <form
          onSubmit={handleSaveSearch}
          className="mb-6 flex flex-col gap-3 rounded-2xl border border-terracotta/40 bg-surface p-4 shadow-card sm:flex-row sm:items-center"
        >
          <input
            type="text"
            required
            minLength={2}
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
            placeholder="Name this search (e.g. 2 BHK Thane under 1 Cr)"
            className="flex-1 rounded-lg border border-sand bg-canvas px-3.5 py-2 text-sm text-ink focus:border-terracotta focus:outline-none"
          />
          <div className="flex gap-2">
            <Button type="submit" size="sm" isLoading={savingSearch}>
              Save &amp; Enable Alerts
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setSaveModalOpen(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {/* Filters Panel */}
      <section className="mb-6 space-y-4 rounded-2xl border border-sand bg-surface p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
            <SlidersHorizontal className="h-3.5 w-3.5 text-terracotta" />
            Refine Search
          </span>
          <div className="flex items-center gap-4">
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-ink">
              <input
                type="checkbox"
                checked={verifiedOnly === 'true'}
                onChange={(e) => {
                  setPage(1);
                  setVerifiedOnly(e.target.checked ? 'true' : '');
                }}
              />
              <ShieldCheck className="h-3.5 w-3.5 text-terracotta" />
              Nivaas Verified Only
            </label>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-terracotta hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset All
            </button>
          </div>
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

      {/* Split-Screen Map + Listings */}
      <div className={showMap ? 'grid gap-6 lg:grid-cols-12' : ''}>
        {/* Listings Column */}
        <div className={showMap ? 'lg:col-span-7' : ''}>
          {loading ? (
            <div
              className={`grid gap-6 sm:grid-cols-2 ${
                showMap ? '' : 'lg:grid-cols-3'
              }`}
            >
              {[1, 2, 3, 4].map((n) => (
                <Skeleton key={n} className="h-80 w-full rounded-2xl" />
              ))}
            </div>
          ) : properties.length === 0 ? (
            <div className="rounded-2xl border border-sand bg-surface p-12 text-center shadow-card">
              <h2 className="font-serif text-2xl font-semibold text-ink">
                No properties match your filters
              </h2>
              <p className="mt-2 text-sm text-muted">
                Try expanding your map area, adjusting budget, or resetting filters.
              </p>
              <Button variant="primary" onClick={resetFilters} className="mt-5">
                Clear All Filters
              </Button>
            </div>
          ) : (
            <>
              <div
                className={`grid gap-6 sm:grid-cols-2 ${
                  showMap ? '' : 'lg:grid-cols-3'
                }`}
              >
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

        {/* Sticky Interactive Map Column */}
        {showMap && (
          <aside className="space-y-3 lg:col-span-5">
            <div className="lg:sticky lg:top-20 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sand bg-surface px-3.5 py-2.5 text-xs">
                <label className="flex cursor-pointer items-center gap-2 font-medium text-ink">
                  <input
                    type="checkbox"
                    checked={searchByMapBounds}
                    onChange={(e) => {
                      if (e.target.checked && pendingBounds) {
                        setSearchByMapBounds(true);
                        setMapBounds(pendingBounds);
                        setPage(1);
                      } else if (!e.target.checked) {
                        clearAreaSearch();
                      } else {
                        setSearchByMapBounds(true);
                      }
                    }}
                  />
                  Update results when map moves
                </label>

                <div className="flex items-center gap-2">
                  {pendingBounds && !searchByMapBounds && (
                    <Button size="sm" variant="outline" onClick={applyPendingAreaSearch}>
                      <Compass className="h-3.5 w-3.5" />
                      Search this area
                    </Button>
                  )}
                  {searchByMapBounds && (
                    <button
                      type="button"
                      onClick={clearAreaSearch}
                      className="font-semibold text-terracotta hover:underline"
                    >
                      Clear Bounds
                    </button>
                  )}
                </div>
              </div>

              <PropertyMap
                properties={properties}
                selectedPropertyId={selectedProperty?._id ?? hoveredId}
                onSelectProperty={(prop) => setSelectedProperty(prop)}
                onBoundsChange={handleMapBoundsChange}
                fitToProperties={!searchByMapBounds}
                heightClass="h-[360px] lg:h-[540px]"
              />

              {selectedProperty && (
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-sand bg-surface p-3.5 shadow-card">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Badge tone="terracotta">Selected Pin</Badge>
                      <span className="font-serif text-base font-semibold text-ink">
                        {formatINR(selectedProperty.price)}
                      </span>
                    </div>
                    <p className="mt-1 truncate font-medium text-ink">
                      {selectedProperty.title}
                    </p>
                    <p className="truncate text-xs text-muted">
                      {selectedProperty.location.locality}, {selectedProperty.location.city}
                    </p>
                  </div>
                  <Link
                    to={`/properties/${selectedProperty.slug || selectedProperty._id}`}
                  >
                    <Button size="sm">View</Button>
                  </Link>
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
