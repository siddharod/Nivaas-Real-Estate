import { Link } from 'react-router-dom';
import { Building2 } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-sand bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-3">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest text-white">
                <Building2 className="h-4 w-4" />
              </span>
              <span className="font-serif text-lg font-semibold tracking-wide text-ink">
                NIVAAS
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-muted">
              Find a place. Find your space. Thoughtfully curated Indian homes, RERA-verified listings, and effortless private viewings.
            </p>
          </div>

          <div>
            <h4 className="mb-3 font-sans text-xs font-semibold uppercase tracking-wider text-muted">
              Discover
            </h4>
            <ul className="space-y-2 text-sm text-ink/85">
              <li><Link to="/explore?purpose=sale" className="hover:text-terracotta">Buy Homes</Link></li>
              <li><Link to="/explore?purpose=rent" className="hover:text-terracotta">Rent Homes</Link></li>
              <li><Link to="/price-intelligence" className="hover:text-terracotta">Price Intelligence &amp; EMI</Link></li>
              <li><Link to="/compare" className="hover:text-terracotta">Compare Properties</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 font-sans text-xs font-semibold uppercase tracking-wider text-muted">
              Popular Cities
            </h4>
            <ul className="space-y-2 text-sm text-ink/85">
              <li><Link to="/explore?city=Mumbai" className="hover:text-terracotta">Mumbai &amp; Thane</Link></li>
              <li><Link to="/explore?city=Bengaluru" className="hover:text-terracotta">Bengaluru</Link></li>
              <li><Link to="/explore?city=Pune" className="hover:text-terracotta">Pune</Link></li>
              <li><Link to="/explore?city=Delhi" className="hover:text-terracotta">Delhi NCR</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 font-sans text-xs font-semibold uppercase tracking-wider text-muted">
              Company &amp; Trust
            </h4>
            <ul className="space-y-2 text-sm text-ink/85">
              <li><Link to="/about" className="hover:text-terracotta">About Nivaas</Link></li>
              <li><Link to="/contact" className="hover:text-terracotta">Contact &amp; Advisory</Link></li>
              <li><Link to="/register" className="hover:text-terracotta">List Your Property</Link></li>
              <li><Link to="/login" className="hover:text-terracotta">Member Sign In</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-sand pt-6 text-xs text-muted sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} Nivaas Marketplace. Built for Indian Real Estate.</p>
          <p>All property listings display RERA registration details where applicable.</p>
        </div>
      </div>
    </footer>
  );
}
