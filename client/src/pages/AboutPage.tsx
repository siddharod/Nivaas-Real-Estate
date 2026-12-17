import { Link } from 'react-router-dom';
import { Building2, Compass, ShieldCheck } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useSEO } from '../hooks/useSEO';

export function AboutPage() {
  useSEO({
    title: 'About Nivaas',
    description:
      'Learn about Nivaas — India’s editorial real estate marketplace built for transparent property discovery.',
  });

  return (
    <div className="mx-auto max-w-5xl space-y-12 px-4 py-14 sm:px-6">
      <section className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
          Our Philosophy
        </p>
        <h1 className="font-serif text-4xl font-semibold text-ink sm:text-5xl">
          Find a place. Find your space.
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-muted">
          Nivaas was designed to replace noisy, cluttered property portals with a calm, transparent Indian real estate experience. From RERA registration visibility and carpet-area breakdowns to conflict-free viewing slots, every workflow respects your time.
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        {[
          {
            icon: ShieldCheck,
            title: 'Verified Transparency',
            text: 'Clear carpet vs. built-up area, INR per sq. ft., furnishing status, and RERA IDs upfront.',
          },
          {
            icon: Compass,
            title: 'Map-First Neighbourhoods',
            text: 'Explore listings across Mumbai, Thane, Bengaluru, Pune, Delhi NCR, and Hyderabad using OpenStreetMap.',
          },
          {
            icon: Building2,
            title: 'Direct Appointments',
            text: 'Reserve private viewing slots with automatic conflict prevention and instant email updates.',
          },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-2xl border border-sand bg-surface p-6 shadow-card"
          >
            <item.icon className="h-6 w-6 text-terracotta" />
            <h2 className="mt-3 font-serif text-xl font-semibold text-ink">{item.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{item.text}</p>
          </div>
        ))}
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sand bg-surface p-8 shadow-card">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-ink">
            Ready to explore homes across India?
          </h2>
          <p className="mt-1 text-sm text-muted">
            Browse curated listings or reach out to our advisory desk.
          </p>
        </div>
        <div className="flex gap-3">
          <Link to="/explore">
            <Button>Explore Properties</Button>
          </Link>
          <Link to="/contact">
            <Button variant="outline">Contact Us</Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
