import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Compass,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { favoritesApi, propertiesApi, publicApi } from '../api/marketplaceApi';
import { getApiErrorMessage } from '../api/client';
import { PropertyCard } from '../components/property/PropertyCard';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useSEO } from '../hooks/useSEO';
import type { Property } from '../types/property';
import { formatINR } from '../utils/currency';

const BUDGET_PRESETS = [
  { label: 'Any Budget', maxPrice: '' },
  { label: 'Under ₹75 L', maxPrice: '7500000' },
  { label: 'Under ₹1.5 Cr', maxPrice: '15000000' },
  { label: 'Under ₹3 Cr', maxPrice: '30000000' },
  { label: 'Under ₹6 Cr', maxPrice: '60000000' },
];

const TESTIMONIALS = [
  {
    quote:
      'Nivaas made shortlisting RERA-verified homes across Bandra and Thane effortless — from carpet area clarity to booking confirmed Sunday visits.',
    author: 'Ananya Deshmukh',
    role: 'Homebuyer, Mumbai',
  },
  {
    quote:
      'Listing our Indiranagar villa took ten minutes. Every viewing request arrived with verified visitor contact details and zero broker spam.',
    author: 'Raghavendra Rao',
    role: 'Property Owner, Bengaluru',
  },
  {
    quote:
      'The side-by-side comparison of price per sq. ft. and furnishing status helped my clients close their Koregaon Park residence in one weekend.',
    author: 'Meera Kulkarni',
    role: 'RERA Advisor, Pune',
  },
];

export function HomePage() {
  useSEO({
    title: 'Nivaas — Find a place. Find your space.',
    description:
      'Curated Indian real estate marketplace for verified residential apartments, villas, plots, and commercial properties.',
  });

  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [purpose, setPurpose] = useState<'sale' | 'rent'>('sale');
  const [city, setCity] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const [featured, setFeatured] = useState<Property[]>([]);
  const [recent, setRecent] = useState<Property[]>([]);
  const [popularCities, setPopularCities] = useState<
    Array<{ city: string; listingsCount: number; avgPrice: number }>
  >([]);
  const [loadingFeed, setLoadingFeed] = useState(true);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    let active = true;
    propertiesApi
      .getHomeFeed()
      .then((data) => {
        if (!active) return;
        setFeatured(data.featured);
        setRecent(data.recent);
        setPopularCities(data.popularCities);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoadingFeed(false);
      });
    return () => {
      active = false;
    };
  }, []);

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
      const saved = await favoritesApi.toggle(propertyId);
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (saved) next.add(propertyId);
        else next.delete(propertyId);
        return next;
      });
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set('purpose', purpose);
    if (city.trim()) params.set('city', city.trim());
    if (propertyType) params.set('propertyType', propertyType);
    if (maxPrice) params.set('maxPrice', maxPrice);
    navigate(`/explore?${params.toString()}`);
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    try {
      await publicApi.subscribeNewsletter(newsletterEmail.trim());
      setNewsletterEmail('');
      showToast('Subscribed to Nivaas editorial market briefings.', 'success');
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Could not subscribe right now.'), 'error');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div>
      {/* Editorial Hero */}
      <section className="border-b border-sand bg-surface">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8 lg:py-20">
          <div className="space-y-6 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-sand bg-canvas px-3.5 py-1 text-xs font-medium text-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-forest" />
              Curated Indian Real Estate &bull; RERA-Aware Marketplace
            </span>
            <h1 className="font-serif text-4xl font-semibold leading-[1.08] text-ink sm:text-5xl lg:text-6xl">
              Find a place. <br />
              <span className="text-terracotta">Find your space.</span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              Thoughtfully vetted residential apartments, independent villas, plots, and commercial spaces across Mumbai, Thane, Bengaluru, Pune, Delhi NCR, and Hyderabad.
            </p>

            {/* Search Bar */}
            <form
              onSubmit={handleSearch}
              className="rounded-2xl border border-sand bg-canvas p-3.5 shadow-card"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
                <div className="flex gap-2">
                  {(['sale', 'rent'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setPurpose(tab)}
                      className={`rounded-lg px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
                        purpose === tab
                          ? 'bg-forest text-white'
                          : 'text-muted hover:text-ink'
                      }`}
                    >
                      {tab === 'sale' ? 'Buy' : 'Rent'}
                    </button>
                  ))}
                  <Link
                    to={isAuthenticated ? '/properties/create' : '/register'}
                    className="rounded-lg px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-terracotta hover:bg-terracotta-soft"
                  >
                    Sell / List
                  </Link>
                </div>
                {import.meta.env.VITE_ENABLE_AI_HUB === 'true' && (
                  <Link
                    to="/ai-hub"
                    className="inline-flex items-center gap-1 text-xs font-medium text-terracotta hover:underline"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Try AI Natural Search
                  </Link>
                )}
              </div>

              <div className="grid gap-2.5 sm:grid-cols-12">
                <div className="relative sm:col-span-4">
                  <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City (Mumbai, Thane, Pune...)"
                    className="w-full rounded-xl border border-sand bg-surface py-2.5 pl-9 pr-3 text-sm text-ink placeholder:text-muted/70 focus:border-terracotta focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-3">
                  <select
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                    aria-label="Property type"
                    className="w-full rounded-xl border border-sand bg-surface px-3 py-2.5 text-sm text-ink focus:border-terracotta focus:outline-none"
                  >
                    <option value="">All Types</option>
                    <option value="apartment">Apartment</option>
                    <option value="villa">Villa</option>
                    <option value="plot">Plot</option>
                    <option value="commercial">Commercial</option>
                  </select>
                </div>
                <div className="sm:col-span-3">
                  <select
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    aria-label="Budget"
                    className="w-full rounded-xl border border-sand bg-surface px-3 py-2.5 text-sm text-ink focus:border-terracotta focus:outline-none"
                  >
                    {BUDGET_PRESETS.map((b) => (
                      <option key={b.label} value={b.maxPrice}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit" className="w-full rounded-xl py-2.5">
                    <Search className="h-4 w-4" />
                    Search
                  </Button>
                </div>
              </div>
            </form>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-sand bg-canvas shadow-elevated">
              <img
                src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80"
                alt="Curated Indian Residence"
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
                    Editorial Pick
                  </p>
                  <p className="mt-0.5 font-serif text-lg font-semibold text-ink">
                    Verified Carpet Area &amp; RERA Transparency
                  </p>
                </div>
                <Link to="/explore">
                  <Button variant="outline" size="sm">
                    Explore
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">
              Curated Portfolio
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-ink">
              Featured Residences
            </h2>
          </div>
          <Link
            to="/explore?sort=relevance"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-terracotta hover:underline"
          >
            View all properties <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loadingFeed ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <Skeleton key={n} className="h-80 w-full rounded-2xl" />
            ))}
          </div>
        ) : featured.length === 0 ? (
          <div className="rounded-2xl border border-sand bg-surface p-10 text-center text-sm text-muted">
            Featured residences will appear here as soon as listings are published.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.slice(0, 6).map((property) => (
              <PropertyCard
                key={property._id}
                property={property}
                isSaved={savedIds.has(property._id)}
                onToggleSave={handleToggleSave}
              />
            ))}
          </div>
        )}
      </section>

      {/* Popular Locations in India */}
      <section className="border-y border-sand bg-surface py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-forest">
                Across India
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-ink">
                Popular Locations
              </h2>
            </div>
            <Link
              to="/price-intelligence"
              className="text-sm font-semibold text-terracotta hover:underline"
            >
              View Price Intelligence &amp; EMI Tools &rarr;
            </Link>
          </div>

          {popularCities.length === 0 ? (
            <div className="rounded-2xl border border-sand bg-canvas p-8 text-center text-sm text-muted">
              City coverage metrics will appear automatically as active listings are published.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {popularCities.map((loc) => (
                <Link
                  key={loc.city}
                  to={`/explore?city=${encodeURIComponent(loc.city)}`}
                  className="group flex items-center justify-between rounded-2xl border border-sand bg-canvas p-5 transition-colors hover:border-terracotta"
                >
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-ink group-hover:text-terracotta">
                      {loc.city}
                    </h3>
                    <p className="mt-1 text-xs text-muted">
                      {loc.listingsCount} active {loc.listingsCount === 1 ? 'listing' : 'listings'} &bull; Avg. {formatINR(loc.avgPrice)}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted transition-transform group-hover:translate-x-1 group-hover:text-terracotta" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Recently Added */}
      {recent.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">
                Fresh on Market
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-ink">
                Recently Added Properties
              </h2>
            </div>
            <Link
              to="/explore?sort=recent"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-terracotta hover:underline"
            >
              Explore newest <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recent.slice(0, 3).map((property) => (
              <PropertyCard
                key={property._id}
                property={property}
                isSaved={savedIds.has(property._id)}
                onToggleSave={handleToggleSave}
              />
            ))}
          </div>
        </section>
      )}

      {/* Why Nivaas & How It Works */}
      <section className="border-y border-sand bg-surface py-16">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">
              Why Nivaas
            </p>
            <h2 className="font-serif text-3xl font-semibold text-ink">
              Designed for clarity in Indian real estate
            </h2>
            <div className="space-y-4 pt-2 text-sm text-ink/90">
              <div className="flex gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
                <div>
                  <p className="font-semibold text-ink">Carpet vs. Built-up Transparency</p>
                  <p className="text-muted">Every listing highlights exact carpet area and derived INR per sq. ft. pricing.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
                <div>
                  <p className="font-semibold text-ink">Conflict-Free Site Visits</p>
                  <p className="text-muted">Reserve exact time slots with instant email confirmation and zero double-booking.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
                <div>
                  <p className="font-semibold text-ink">Map &amp; Side-by-Side Comparison</p>
                  <p className="text-muted">Explore neighbourhoods on OpenStreetMap and compare up to three homes effortlessly.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-forest">
              How It Works
            </p>
            <h2 className="font-serif text-3xl font-semibold text-ink">
              Three calm steps to your next space
            </h2>
            <div className="grid gap-4 pt-2">
              {[
                {
                  icon: Compass,
                  step: '01. Discover & Filter',
                  text: 'Search by locality, BHK, carpet area, possession status, and RERA compliance.',
                },
                {
                  icon: CalendarCheck,
                  step: '02. Book Private Viewing',
                  text: 'Pick a verified date and time slot as a guest or registered member.',
                },
                {
                  icon: Building2,
                  step: '03. Compare & Decide',
                  text: 'Shortlist favourites, inspect side-by-side metrics, and move forward with confidence.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="flex items-start gap-4 rounded-xl border border-sand bg-canvas p-4"
                >
                  <item.icon className="mt-0.5 h-5 w-5 shrink-0 text-terracotta" />
                  <div>
                    <p className="font-semibold text-ink">{item.step}</p>
                    <p className="text-xs leading-relaxed text-muted">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">
            Stories
          </p>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-ink">
            Trusted by buyers, sellers &amp; advisors
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <blockquote
              key={t.author}
              className="flex flex-col justify-between rounded-2xl border border-sand bg-surface p-6 shadow-card"
            >
              <p className="text-sm leading-relaxed text-ink/90">&ldquo;{t.quote}&rdquo;</p>
              <footer className="mt-5 border-t border-sand pt-4">
                <p className="font-serif text-base font-semibold text-ink">{t.author}</p>
                <p className="text-xs text-muted">{t.role}</p>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* Seller / Agent CTA + Newsletter */}
      <section className="border-t border-sand bg-forest py-14 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8">
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/75">
              For Owners &amp; RERA Advisors
            </p>
            <h2 className="font-serif text-3xl font-semibold">
              Have a residence or commercial floor to list?
            </h2>
            <p className="text-sm leading-relaxed text-white/80">
              Publish high-resolution listings with verified specifications, map pins, and streamlined viewing slot management.
            </p>
            <Link to={isAuthenticated ? '/properties/create' : '/register'} className="inline-block pt-1">
              <Button variant="primary" size="lg">
                List Your Property
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <form
            onSubmit={handleNewsletterSubmit}
            className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-sm"
          >
            <h3 className="font-serif text-xl font-semibold">Nivaas Market Briefing</h3>
            <p className="mt-1 text-xs text-white/80">
              Monthly notes on Indian micro-markets, RERA updates, and curated architectural listings.
            </p>
            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="you@example.in"
                className="flex-1 rounded-xl border border-white/25 bg-white/95 px-3.5 py-2.5 text-sm text-[#202321] placeholder:text-[#77766F] focus:outline-none"
              />
              <Button type="submit" variant="primary" isLoading={subscribing}>
                Subscribe
              </Button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
