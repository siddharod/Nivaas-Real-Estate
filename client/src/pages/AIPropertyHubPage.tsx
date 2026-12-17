import { useEffect, useState } from 'react';
import { ExternalLink, Globe, Search, Sparkles } from 'lucide-react';
import { aiApi } from '../api/marketplaceApi';
import { getApiErrorMessage } from '../api/client';
import { PropertyCard } from '../components/property/PropertyCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { useToast } from '../context/ToastContext';
import { useSEO } from '../hooks/useSEO';
import type { Property } from '../types/property';

const SAMPLE_QUERIES = [
  'Find a 2BHK apartment in Thane under 1 crore with parking, a gym and good connectivity.',
  '3BHK apartment in Mumbai ready to move with lift and security.',
  'Villa in Bengaluru with garden and parking.',
];

export function AIPropertyHubPage() {
  useSEO({
    title: 'AI Property Hub',
    description: 'Natural-language Indian real estate discovery powered by Nivaas AI.',
  });

  const { showToast } = useToast();
  const flagEnabled = import.meta.env.VITE_ENABLE_AI_HUB === 'true';

  const [backendStatus, setBackendStatus] = useState<{
    enabled: boolean;
    providers: { llmConfigured: boolean; firecrawlConfigured: boolean };
  } | null>(null);
  const [query, setQuery] = useState(SAMPLE_QUERIES[0]);
  const [includeExternal, setIncludeExternal] = useState(false);
  const [searching, setSearching] = useState(false);
  const [result, setResult] = useState<{
    intent: Record<string, unknown>;
    aiProvider: string;
    matches: Array<{ property: Property; matchScore: number; matchReasons: string[] }>;
    alternatives: Array<{ property: Property; matchScore: number; matchReasons: string[] }>;
    externalResults: Array<{
      title: string;
      url: string;
      domain: string;
      snippet: string;
      sourceName: string;
    }>;
  } | null>(null);

  useEffect(() => {
    aiApi
      .getStatus()
      .then(setBackendStatus)
      .catch(() => undefined);
  }, []);

  if (!flagEnabled || (backendStatus && !backendStatus.enabled)) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-sand bg-surface p-10 shadow-card">
          <Sparkles className="mx-auto h-10 w-10 text-terracotta" />
          <h1 className="mt-3 font-serif text-3xl font-semibold text-ink">
            AI Property Hub is currently disabled
          </h1>
          <p className="mt-2 text-sm text-muted">
            Enable <code className="font-mono">VITE_ENABLE_AI_HUB=true</code> in the client and{' '}
            <code className="font-mono">ENABLE_AI_HUB=true</code> on the server to activate natural-language property discovery. All core Nivaas search and booking workflows continue operating normally.
          </p>
        </div>
      </div>
    );
  }

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    try {
      const data = await aiApi.search(query.trim(), includeExternal);
      setResult(data);
    } catch (error) {
      showToast(getApiErrorMessage(error, 'AI search failed.'), 'error');
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-terracotta/30 bg-terracotta-soft px-3 py-1 text-xs font-semibold text-terracotta">
          <Sparkles className="h-3.5 w-3.5" />
          Nivaas AI Discovery
        </span>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-ink sm:text-4xl">
          AI Property Hub
        </h1>
        <p className="mt-1 text-sm text-muted">
          Describe your ideal home in plain language — we extract location, budget, BHK, and amenities to rank matching Nivaas listings.
        </p>
      </div>

      <form
        onSubmit={handleSearch}
        className="space-y-4 rounded-2xl border border-sand bg-surface p-6 shadow-card"
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Describe what you are looking for..."
            className="flex-1 rounded-xl border border-sand bg-canvas px-4 py-3 text-sm text-ink focus:border-terracotta focus:outline-none"
          />
          <Button type="submit" size="lg" isLoading={searching}>
            <Search className="h-4 w-4" />
            Discover Matches
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {SAMPLE_QUERIES.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => setQuery(sample)}
                className="rounded-full border border-sand bg-canvas px-3 py-1 text-xs text-muted hover:border-terracotta hover:text-ink"
              >
                {sample.slice(0, 48)}...
              </button>
            ))}
          </div>

          {backendStatus?.providers.firecrawlConfigured && (
            <label className="inline-flex items-center gap-2 text-xs text-muted">
              <input
                type="checkbox"
                checked={includeExternal}
                onChange={(e) => setIncludeExternal(e.target.checked)}
              />
              Include external Firecrawl web discovery
            </label>
          )}
        </div>
      </form>

      {result && (
        <div className="space-y-10">
          {/* Extracted Intent */}
          <div className="rounded-2xl border border-sand bg-surface p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Structured Intent Extracted ({result.aiProvider})
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {Object.entries(result.intent).map(([k, v]) => {
                if (!v || (Array.isArray(v) && v.length === 0)) return null;
                return (
                  <Badge key={k} tone="forest">
                    {k}: {Array.isArray(v) ? v.join(', ') : String(v)}
                  </Badge>
                );
              })}
            </div>
          </div>

          {/* Ranked Matches */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Top Ranked Matches ({result.matches.length})
            </h2>
            {result.matches.length === 0 ? (
              <p className="text-sm text-muted">
                No exact matches found in Nivaas inventory. See suggested alternatives below.
              </p>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {result.matches.map((item) => (
                  <div key={item.property._id} className="space-y-2.5">
                    <PropertyCard property={item.property} />
                    <div className="rounded-xl border border-sand bg-surface p-3 text-xs">
                      <div className="flex items-center justify-between font-semibold text-forest">
                        <span>AI Match Score</span>
                        <span>{item.matchScore}%</span>
                      </div>
                      <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-muted">
                        {item.matchReasons.map((reason) => (
                          <li key={reason}>{reason}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Alternatives */}
          {result.alternatives.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-ink">
                Alternative Suggestions
              </h2>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {result.alternatives.map((item) => (
                  <PropertyCard key={item.property._id} property={item.property} />
                ))}
              </div>
            </section>
          )}

          {/* External Discovery */}
          {result.externalResults.length > 0 && (
            <section className="space-y-4">
              <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-ink">
                <Globe className="h-5 w-5 text-terracotta" />
                External Web Results (Attributed)
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {result.externalResults.map((ext) => (
                  <a
                    key={ext.url}
                    href={ext.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-2xl border border-sand bg-surface p-5 transition-colors hover:border-terracotta"
                  >
                    <div className="flex items-center justify-between text-xs text-muted">
                      <span>{ext.domain}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </div>
                    <p className="mt-1 font-serif text-lg font-semibold text-ink">
                      {ext.title}
                    </p>
                    <p className="mt-1 text-xs text-muted">{ext.snippet}</p>
                  </a>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
