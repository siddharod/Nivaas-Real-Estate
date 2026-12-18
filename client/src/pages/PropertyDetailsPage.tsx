import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  BedDouble,
  Building2,
  Calendar,
  Car,
  Check,
  Flag,
  Heart,
  MapPin,
  Maximize2,
  MessageSquare,
  Scale,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import {
  appointmentsApi,
  favoritesApi,
  messagingApi,
  propertiesApi,
} from '../api/marketplaceApi';
import { getApiErrorMessage } from '../api/client';
import { PropertyMap } from '../components/map/PropertyMap';
import { EmiCalculator } from '../components/property/EmiCalculator';
import { PropertyCard } from '../components/property/PropertyCard';
import { PropertyGallery } from '../components/property/PropertyGallery';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Skeleton } from '../components/ui/Skeleton';
import { useAuth } from '../context/AuthContext';
import { useCompare } from '../context/CompareContext';
import { useToast } from '../context/ToastContext';
import { useSEO } from '../hooks/useSEO';
import type { NearbyAmenityItem, Property } from '../types/property';
import { formatExactINR, formatINR } from '../utils/currency';

export function PropertyDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { isInCompare, toggleCompare } = useCompare();
  const { showToast } = useToast();

  const [property, setProperty] = useState<Property | null>(null);
  const [similar, setSimilar] = useState<Property[]>([]);
  const [nearbyAmenities, setNearbyAmenities] = useState<NearbyAmenityItem[]>([]);
  const [amenitiesSource, setAmenitiesSource] = useState<'osm_overpass' | 'unavailable'>('unavailable');
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [startingChat, setStartingChat] = useState(false);

  // Booking widget state
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const [scheduledDate, setScheduledDate] = useState(tomorrow);
  const [slots, setSlots] = useState<Array<{ timeSlot: string; isAvailable: boolean }>>([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [bookingNotes, setBookingNotes] = useState('');
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Report modal state
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('incorrect_price');
  const [reportDetails, setReportDetails] = useState('');
  const [reporting, setReporting] = useState(false);

  useSEO({
    title: property ? `${property.title} — ${property.location.city}` : 'Property Details',
    description: property
      ? `${property.specs.bhk} BHK ${property.propertyType} in ${property.location.locality}, ${property.location.city} at ${formatINR(property.price)}.`
      : 'View detailed Indian property specifications and schedule a private viewing.',
    ogImage: property?.images?.[0]?.url,
  });

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    propertiesApi
      .getDetail(id)
      .then((data) => {
        setProperty(data.property);
        setSimilar(data.similar);
      })
      .catch((err) => {
        showToast(getApiErrorMessage(err, 'Property not found.'), 'error');
      })
      .finally(() => setLoading(false));

    propertiesApi
      .getNearbyAmenities(id, 2000)
      .then((res) => {
        setNearbyAmenities(res.items);
        setAmenitiesSource(res.source);
      })
      .catch(() => undefined);
  }, [id, showToast]);

  useEffect(() => {
    if (user) {
      setGuestName(user.name);
      setGuestEmail(user.email);
      setGuestPhone(user.phone || '');
    }
  }, [user]);

  useEffect(() => {
    if (!property || !isAuthenticated) return;
    favoritesApi
      .getIds()
      .then((ids) => setIsSaved(ids.includes(property._id)))
      .catch(() => undefined);
  }, [property, isAuthenticated]);

  useEffect(() => {
    if (!property || !scheduledDate) return;
    appointmentsApi
      .getSlots(property._id, scheduledDate)
      .then((loadedSlots) => {
        setSlots(loadedSlots);
        const firstAvailable = loadedSlots.find((s) => s.isAvailable);
        setSelectedSlot(firstAvailable?.timeSlot ?? '');
      })
      .catch(() => undefined);
  }, [property, scheduledDate]);

  const handleToggleSave = async () => {
    if (!property) return;
    if (!isAuthenticated) {
      showToast('Please sign in to save properties.', 'info');
      return;
    }
    try {
      const saved = await favoritesApi.toggle(property._id);
      setIsSaved(saved);
      showToast(saved ? 'Property saved to shortlist.' : 'Removed from saved.', 'info');
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('Listing link copied to clipboard.', 'success');
    } catch {
      showToast('Copy the page URL from your browser address bar.', 'info');
    }
  };

  const handleMessageSeller = async () => {
    if (!property) return;
    if (!isAuthenticated) {
      showToast('Please sign in to message the property owner or advisor.', 'info');
      navigate(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    setStartingChat(true);
    try {
      const conv = await messagingApi.startConversation(property._id);
      navigate(`/messages?conversation=${conv._id}`);
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Could not start conversation.'), 'error');
    } finally {
      setStartingChat(false);
    }
  };

  const handleBookViewing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!property || !selectedSlot) {
      showToast('Please select an available viewing slot.', 'error');
      return;
    }
    setBookingSubmitting(true);
    try {
      await appointmentsApi.book({
        propertyId: property._id,
        scheduledDate,
        timeSlot: selectedSlot,
        guestName,
        guestEmail,
        guestPhone,
        notes: bookingNotes,
      });
      setBookingSuccess(true);
      showToast('Viewing appointment requested! Confirmation email sent.', 'success');
      const updatedSlots = await appointmentsApi.getSlots(property._id, scheduledDate);
      setSlots(updatedSlots);
      setSelectedSlot('');
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Could not book viewing.'), 'error');
    } finally {
      setBookingSubmitting(false);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!property) return;
    setReporting(true);
    try {
      await propertiesApi.report(property._id, {
        reason: reportReason,
        details: reportDetails,
      });
      setReportOpen(false);
      setReportDetails('');
      showToast('Report submitted. Thank you for helping keep Nivaas accurate.', 'success');
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    } finally {
      setReporting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10">
        <Skeleton className="h-96 w-full rounded-2xl" />
        <Skeleton className="h-56 w-full rounded-2xl" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-semibold text-ink">Property not found</h1>
        <p className="mt-2 text-sm text-muted">
          This listing may have been removed or is no longer active.
        </p>
        <Link to="/explore" className="mt-6 inline-block">
          <Button>Browse Properties</Button>
        </Link>
      </div>
    );
  }

  const inCompare = isInCompare(property._id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Gallery */}
      <PropertyGallery images={property.images} title={property.title} />

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        {/* Left Details Column */}
        <div className="space-y-8 lg:col-span-8">
          <div className="border-b border-sand pb-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={property.purpose === 'sale' ? 'forest' : 'terracotta'}>
                {property.purpose === 'sale' ? 'For Sale' : 'For Rent'}
              </Badge>
              <Badge tone="neutral" className="capitalize">
                {property.propertyType}
              </Badge>
              <Badge tone="neutral">
                {property.possessionStatus === 'ready_to_move'
                  ? 'Ready to Move'
                  : 'Under Construction'}
              </Badge>
              {property.nivaasVerification?.status === 'verified' && (
                <Badge tone="terracotta">
                  <ShieldCheck className="mr-1 h-3 w-3" />
                  Nivaas Verified
                </Badge>
              )}
              {property.reraNumber && (
                <Badge tone="forest" className="font-mono">
                  RERA: {property.reraNumber}
                </Badge>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="font-serif text-3xl font-semibold text-ink sm:text-4xl">
                  {property.title}
                </h1>
                <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
                  <MapPin className="h-4 w-4 text-terracotta" />
                  {property.location.address}, {property.location.locality},{' '}
                  {property.location.city}, {property.location.state} —{' '}
                  {property.location.pincode}
                </p>
              </div>

              <div className="text-left sm:text-right">
                <p className="font-serif text-3xl font-semibold text-terracotta">
                  {formatINR(property.price)}
                  {property.purpose === 'rent' && (
                    <span className="font-sans text-sm font-normal text-muted"> /month</span>
                  )}
                </p>
                <p className="text-xs text-muted">{formatExactINR(property.price)}</p>
                {property.pricePerSqFt > 0 && (
                  <p className="mt-0.5 font-mono text-xs text-muted">
                    ₹{property.pricePerSqFt.toLocaleString('en-IN')} / sq.ft carpet
                  </p>
                )}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <Button variant={isSaved ? 'primary' : 'outline'} size="sm" onClick={handleToggleSave}>
                <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                {isSaved ? 'Saved' : 'Save Property'}
              </Button>
              <Button
                variant={inCompare ? 'secondary' : 'outline'}
                size="sm"
                onClick={() => toggleCompare(property._id)}
              >
                <Scale className="h-4 w-4" />
                {inCompare ? 'In Compare' : 'Compare'}
              </Button>
              <Button variant="outline" size="sm" onClick={handleShare}>
                <Share2 className="h-4 w-4" />
                Share
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setReportOpen((p) => !p)}>
                <Flag className="h-4 w-4 text-muted" />
                Report
              </Button>
            </div>

            {reportOpen && (
              <form
                onSubmit={handleReportSubmit}
                className="mt-4 space-y-3 rounded-xl border border-sand bg-canvas p-4"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-ink">
                  Report Listing Issue
                </p>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full rounded-lg border border-sand bg-surface px-3 py-2 text-sm text-ink"
                >
                  <option value="incorrect_price">Incorrect Price</option>
                  <option value="sold_out">Already Sold / Rented</option>
                  <option value="fake_listing">Suspected Fake Listing</option>
                  <option value="spam">Spam or Duplicate</option>
                  <option value="other">Other</option>
                </select>
                <textarea
                  required
                  minLength={10}
                  rows={2}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Briefly explain the issue (min 10 characters)..."
                  className="w-full rounded-lg border border-sand bg-surface px-3 py-2 text-sm text-ink"
                />
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="ghost" size="sm" onClick={() => setReportOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" isLoading={reporting}>
                    Submit Report
                  </Button>
                </div>
              </form>
            )}
          </div>

          {/* Key Specifications */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-ink">Key Specifications</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-sand bg-surface p-4">
                <span className="flex items-center gap-2 text-xs text-muted">
                  <BedDouble className="h-4 w-4 text-terracotta" /> Configuration
                </span>
                <p className="mt-1 font-semibold text-ink">
                  {property.specs.bhk > 0 ? `${property.specs.bhk} BHK` : property.propertyType} &bull;{' '}
                  {property.specs.bathrooms} Bath &bull; {property.specs.balconies} Balc.
                </p>
              </div>
              <div className="rounded-xl border border-sand bg-surface p-4">
                <span className="flex items-center gap-2 text-xs text-muted">
                  <Maximize2 className="h-4 w-4 text-terracotta" /> Area Breakdown
                </span>
                <p className="mt-1 font-semibold text-ink">
                  {property.specs.carpetArea.toLocaleString('en-IN')} sq.ft Carpet
                </p>
                {property.specs.builtUpArea && (
                  <p className="text-xs text-muted">
                    {property.specs.builtUpArea.toLocaleString('en-IN')} sq.ft Built-up
                  </p>
                )}
              </div>
              <div className="rounded-xl border border-sand bg-surface p-4">
                <span className="flex items-center gap-2 text-xs text-muted">
                  <Car className="h-4 w-4 text-terracotta" /> Furnishing &amp; Parking
                </span>
                <p className="mt-1 font-semibold capitalize text-ink">
                  {property.specs.furnishing} &bull; {property.specs.parking} Parking
                </p>
              </div>
            </div>
          </section>

          {/* Description */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl font-semibold text-ink">About this Space</h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-ink/90">
              {property.description}
            </p>
          </section>

          {/* Amenities */}
          {property.amenities.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-serif text-2xl font-semibold text-ink">Amenities</h2>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {property.amenities.map((amenity) => (
                  <div
                    key={amenity}
                    className="flex items-center gap-2 rounded-xl border border-sand bg-surface px-3.5 py-2.5 text-sm text-ink"
                  >
                    <Check className="h-4 w-4 text-forest" />
                    {amenity}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Location Map & Nearby Amenities */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-2xl font-semibold text-ink">
                Neighbourhood Map &amp; Nearby Amenities
              </h2>
              <span className="text-xs text-muted">
                Powered by OpenStreetMap (within 2 km)
              </span>
            </div>
            <PropertyMap
              properties={[property]}
              amenities={nearbyAmenities}
              heightClass="h-80"
              zoom={14}
            />

            {nearbyAmenities.length > 0 ? (
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {nearbyAmenities.slice(0, 9).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-sand bg-surface px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="truncate font-semibold text-ink">{item.name}</p>
                      <p className="capitalize text-muted">
                        {item.category.replace('_', ' ')}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-terracotta">
                      {item.distanceMeters >= 1000
                        ? `${(item.distanceMeters / 1000).toFixed(1)} km`
                        : `${item.distanceMeters} m`}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted">
                {amenitiesSource === 'osm_overpass'
                  ? 'No tagged transit or civic amenities returned within 2 km for these coordinates.'
                  : 'Nearby OpenStreetMap amenity highlights could not be loaded right now; interactive map location remains active.'}
              </p>
            )}
          </section>

          {/* Home Loan EMI Calculator */}
          {property.purpose === 'sale' && (
            <EmiCalculator initialPropertyPrice={property.price} />
          )}
        </div>

        {/* Right Sticky Booking & Owner Column */}
        <aside className="space-y-6 lg:col-span-4">
          {/* Book a Viewing Card */}
          <div className="rounded-2xl border border-sand bg-surface p-6 shadow-elevated">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-terracotta">
              <Calendar className="h-4 w-4" />
              Private Site Visit
            </div>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-ink">
              Book a Viewing
            </h2>
            <p className="mt-1 text-xs text-muted">
              Select a date and available slot. Instant email confirmation included.
            </p>

            {bookingSuccess && (
              <div className="mt-4 rounded-xl border border-forest/30 bg-forest-soft p-3 text-xs text-forest">
                Viewing request submitted! Check your email for updates, or manage it in your Dashboard.
              </div>
            )}

            <form onSubmit={handleBookViewing} className="mt-5 space-y-4">
              <Input
                label="Preferred Date"
                type="date"
                min={tomorrow}
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                required
              />

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
                  Available Time Slots (IST)
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {slots.map((slot) => (
                    <button
                      key={slot.timeSlot}
                      type="button"
                      disabled={!slot.isAvailable}
                      onClick={() => setSelectedSlot(slot.timeSlot)}
                      className={`rounded-lg border px-2 py-2 text-xs font-semibold transition-colors ${
                        !slot.isAvailable
                          ? 'cursor-not-allowed border-sand bg-subtle text-muted/50 line-through'
                          : selectedSlot === slot.timeSlot
                            ? 'border-terracotta bg-terracotta text-white'
                            : 'border-sand bg-canvas text-ink hover:border-terracotta'
                      }`}
                    >
                      {slot.timeSlot}
                    </button>
                  ))}
                </div>
              </div>

              <Input
                label="Your Name"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Aarav Kulkarni"
                required
              />
              <Input
                label="Email Address"
                type="email"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                placeholder="aarav@example.in"
                required
              />
              <Input
                label="Mobile Number"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                placeholder="9820112233"
                required
              />
              <textarea
                rows={2}
                value={bookingNotes}
                onChange={(e) => setBookingNotes(e.target.value)}
                placeholder="Optional note for the owner or advisor..."
                className="w-full rounded-lg border border-sand bg-canvas px-3 py-2 text-sm text-ink focus:border-terracotta focus:outline-none"
              />
              <Button
                type="submit"
                size="lg"
                isLoading={bookingSubmitting}
                disabled={!selectedSlot}
                className="w-full"
              >
                Request Viewing Slot
              </Button>
            </form>
          </div>

          {/* Seller / Agent Card */}
          <div className="rounded-2xl border border-sand bg-surface p-6 shadow-card">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Listed By
            </p>
            <div className="mt-3 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-forest text-base font-semibold text-white">
                {property.owner?.name?.charAt(0).toUpperCase() || 'N'}
              </div>
              <div>
                <p className="font-serif text-lg font-semibold text-ink">
                  {property.owner?.name}
                </p>
                <p className="text-xs capitalize text-muted">
                  {property.owner?.agencyName || property.owner?.role}
                </p>
              </div>
            </div>
            {property.owner?.reraId && (
              <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-forest-soft px-2.5 py-1 font-mono text-xs text-forest">
                <ShieldCheck className="h-3.5 w-3.5" />
                Agent RERA: {property.owner.reraId}
              </p>
            )}
            <div className="mt-3 rounded-xl border border-sand bg-canvas p-3 text-xs">
              <p className="font-semibold text-ink">
                Nivaas Platform Verification:{' '}
                <span className="capitalize text-terracotta">
                  {property.nivaasVerification?.status ?? 'unverified'}
                </span>
              </p>
              <p className="mt-1 text-[11px] text-muted">
                Nivaas verification reflects internal document checks and is distinct from government RERA registration.
              </p>
            </div>
            {property.owner?.bio && (
              <p className="mt-3 text-xs leading-relaxed text-muted">{property.owner.bio}</p>
            )}
            {(!user || user.id !== property.owner?._id) && (
              <Button
                variant="secondary"
                size="md"
                isLoading={startingChat}
                onClick={handleMessageSeller}
                className="mt-4 w-full"
              >
                <MessageSquare className="h-4 w-4" />
                Message Seller / Advisor
              </Button>
            )}
            <div className="mt-4 flex items-center gap-2 border-t border-sand pt-3 text-xs text-muted">
              <Building2 className="h-3.5 w-3.5" />
              <span>{property.viewsCount} property views</span>
            </div>
          </div>
        </aside>
      </div>

      {/* Similar Properties */}
      {similar.length > 0 && (
        <section className="mt-16 border-t border-sand pt-12">
          <h2 className="mb-6 font-serif text-2xl font-semibold text-ink">
            Similar Properties in {property.location.city}
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((item) => (
              <PropertyCard key={item._id} property={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
