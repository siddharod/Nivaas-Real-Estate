import { useCallback, useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertCircle, BarChart3, Info, TrendingUp } from 'lucide-react';
import { analyticsApi } from '../api/marketplaceApi';
import { getApiErrorMessage } from '../api/client';
import { EmiCalculator } from '../components/property/EmiCalculator';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { useToast } from '../context/ToastContext';
import { useSEO } from '../hooks/useSEO';
import type { PriceIntelligenceData } from '../types/property';
import { formatExactINR, formatINR } from '../utils/currency';

export function PriceIntelligencePage() {
  useSEO({
    title: 'Property Price Intelligence',
    description:
      'Analyze average property prices, price per sq. ft., locality comparisons, and budget trends across Nivaas listings.',
  });

  const { showToast } = useToast();

  const [city, setCity] = useState('');
  const [locality, setLocality] = useState('');
  const [purpose, setPurpose] = useState<'sale' | 'rent' | ''>('sale');
  const [propertyType, setPropertyType] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const [data, setData] = useState<PriceIntelligenceData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const res = await analyticsApi.getPriceIntelligence({
        city,
        locality,
        purpose,
        propertyType,
        fromDate,
        toDate,
      });
      setData(res);
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Failed to load price intelligence.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [city, locality, purpose, propertyType, fromDate, toDate, showToast]);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  const resetFilters = () => {
    setCity('');
    setLocality('');
    setPurpose('sale');
    setPropertyType('');
    setFromDate('');
    setToDate('');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">
            <TrendingUp className="h-4 w-4" />
            Nivaas Data Insights
          </span>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-ink sm:text-4xl">
            Property Price Intelligence
          </h1>
          <p className="mt-1 text-sm text-muted">
            Real-time locality averages, price-per-sq.ft benchmarks, and segment analytics computed from active Nivaas listings.
          </p>
        </div>

        {data && (
          <Badge tone="forest">
            Sample Size: {data.coverage.totalSampleSize} active{' '}
            {data.coverage.totalSampleSize === 1 ? 'listing' : 'listings'}
          </Badge>
        )}
      </div>

      {/* Filters */}
      <section className="rounded-2xl border border-sand bg-surface p-5 shadow-card">
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            aria-label="Filter by city"
            className="rounded-lg border border-sand bg-canvas px-3 py-2 text-sm text-ink"
          >
            <option value="">All Cities</option>
            {(data?.availableCities ?? []).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={locality}
            onChange={(e) => setLocality(e.target.value)}
            placeholder="Locality (e.g. Bandra)"
            className="rounded-lg border border-sand bg-canvas px-3 py-2 text-sm text-ink"
          />

          <select
            value={purpose}
            onChange={(e) => setPurpose(e.target.value as 'sale' | 'rent' | '')}
            aria-label="Purpose"
            className="rounded-lg border border-sand bg-canvas px-3 py-2 text-sm text-ink"
          >
            <option value="">Sale &amp; Rent</option>
            <option value="sale">For Sale</option>
            <option value="rent">For Rent</option>
          </select>

          <select
            value={propertyType}
            onChange={(e) => setPropertyType(e.target.value)}
            aria-label="Property type"
            className="rounded-lg border border-sand bg-canvas px-3 py-2 text-sm text-ink"
          >
            <option value="">All Types</option>
            <option value="apartment">Apartment</option>
            <option value="villa">Villa</option>
            <option value="plot">Plot</option>
            <option value="commercial">Commercial</option>
          </select>

          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            aria-label="From date"
            className="rounded-lg border border-sand bg-canvas px-3 py-2 text-sm text-ink"
          />

          <div className="flex gap-2">
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              aria-label="To date"
              className="w-full rounded-lg border border-sand bg-canvas px-3 py-2 text-sm text-ink"
            />
            <Button variant="outline" size="sm" onClick={resetFilters}>
              Reset
            </Button>
          </div>
        </div>
      </section>

      {/* Honest Data Coverage Notice */}
      {data && (
        <div className="flex items-start gap-2.5 rounded-xl border border-sand bg-surface px-4 py-3 text-xs text-muted">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
          <p>{data.coverage.disclaimer}</p>
        </div>
      )}

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-72 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      ) : !data || data.coverage.totalSampleSize === 0 ? (
        <div className="rounded-2xl border border-sand bg-surface p-12 text-center shadow-card">
          <AlertCircle className="mx-auto h-10 w-10 text-terracotta" />
          <h2 className="mt-3 font-serif text-2xl font-semibold text-ink">
            Insufficient data for selected filters
          </h2>
          <p className="mt-2 text-sm text-muted">
            No active Nivaas listings match these criteria yet. Broaden your city, locality, or date filters to view analytics.
          </p>
          <Button variant="primary" onClick={resetFilters} className="mt-5">
            Reset Analytics Filters
          </Button>
        </div>
      ) : (
        <>
          {/* Summary KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-sand bg-surface p-5 shadow-card">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Average Listed Price
              </p>
              <p className="mt-2 font-serif text-3xl font-semibold text-ink">
                {formatINR(data.summary.avgPrice)}
              </p>
              <p className="mt-1 text-xs text-muted">
                Across {data.coverage.totalSampleSize} active listings
              </p>
            </div>

            <div className="rounded-2xl border border-sand bg-surface p-5 shadow-card">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Avg. Price / sq.ft
              </p>
              <p className="mt-2 font-serif text-3xl font-semibold text-terracotta">
                ₹{data.summary.avgPricePerSqFt.toLocaleString('en-IN')}
              </p>
              <p className="mt-1 text-xs text-muted">Carpet area basis</p>
            </div>

            <div className="rounded-2xl border border-sand bg-surface p-5 shadow-card">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Avg. Carpet Area
              </p>
              <p className="mt-2 font-serif text-3xl font-semibold text-forest">
                {data.summary.avgCarpetArea.toLocaleString('en-IN')} sq.ft
              </p>
              <p className="mt-1 text-xs text-muted">
                Covering {data.coverage.localitiesCount} localities
              </p>
            </div>
          </div>

          {data.coverage.insufficientData && (
            <div className="rounded-xl border border-terracotta/30 bg-terracotta-soft px-4 py-3 text-xs text-terracotta">
              Note: Sample size is small ({data.coverage.totalSampleSize} listing). Locality comparisons and trends become more representative as more listings are added.
            </div>
          )}

          {/* Charts Grid */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Locality Comparison (Avg Price / sq.ft) */}
            <div className="rounded-2xl border border-sand bg-surface p-6 shadow-card">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-serif text-xl font-semibold text-ink">
                  Price / sq.ft by Locality
                </h2>
                <BarChart3 className="h-4 w-4 text-muted" />
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.localityStats}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8E5DF" />
                    <XAxis dataKey="locality" stroke="#77766F" fontSize={11} />
                    <YAxis stroke="#77766F" fontSize={11} />
                    <Tooltip
                      formatter={(val) =>
                        `₹${Number(val ?? 0).toLocaleString('en-IN')} / sq.ft`
                      }
                    />
                    <Bar dataKey="avgPricePerSqFt" fill="#A66A45" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Listing Price Trends over Time */}
            <div className="rounded-2xl border border-sand bg-surface p-6 shadow-card">
              <h2 className="mb-4 font-serif text-xl font-semibold text-ink">
                Listing Price Trends Over Time
              </h2>
              {data.priceTrends.length < 2 ? (
                <div className="flex h-72 flex-col items-center justify-center rounded-xl border border-dashed border-sand bg-canvas p-6 text-center">
                  <p className="font-medium text-ink">Single-month sample only</p>
                  <p className="mt-1 text-xs text-muted">
                    Current listings belong to {data.priceTrends[0]?.month || 'one period'}. Multi-month trends appear automatically as listings span multiple months.
                  </p>
                </div>
              ) : (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data.priceTrends}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E8E5DF" />
                      <XAxis dataKey="month" stroke="#77766F" fontSize={11} />
                      <YAxis stroke="#77766F" fontSize={11} />
                      <Tooltip
                        formatter={(val) => formatExactINR(Number(val ?? 0))}
                      />
                      <Line
                        type="monotone"
                        dataKey="avgPrice"
                        stroke="#35483D"
                        strokeWidth={2.5}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Residential vs Commercial */}
            <div className="rounded-2xl border border-sand bg-surface p-6 shadow-card">
              <h2 className="mb-4 font-serif text-xl font-semibold text-ink">
                Residential vs. Commercial (Avg Price / sq.ft)
              </h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.segmentComparison}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8E5DF" />
                    <XAxis dataKey="segment" stroke="#77766F" fontSize={12} />
                    <YAxis stroke="#77766F" fontSize={12} />
                    <Tooltip
                      formatter={(val) =>
                        `₹${Number(val ?? 0).toLocaleString('en-IN')} / sq.ft`
                      }
                    />
                    <Bar dataKey="avgPricePerSqFt" fill="#35483D" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Budget Distribution */}
            <div className="rounded-2xl border border-sand bg-surface p-6 shadow-card">
              <h2 className="mb-4 font-serif text-xl font-semibold text-ink">
                Budget-Based Inventory Analysis
              </h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.budgetAnalysis}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8E5DF" />
                    <XAxis dataKey="range" stroke="#77766F" fontSize={11} />
                    <YAxis allowDecimals={false} stroke="#77766F" fontSize={11} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#A66A45" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Locality Comparison Table */}
          <section className="overflow-x-auto rounded-2xl border border-sand bg-surface shadow-card">
            <div className="border-b border-sand px-6 py-4">
              <h2 className="font-serif text-xl font-semibold text-ink">
                Locality Breakdown
              </h2>
            </div>
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-sand bg-canvas text-xs uppercase text-muted">
                <tr>
                  <th className="p-4">Locality &amp; City</th>
                  <th className="p-4">Avg. Price</th>
                  <th className="p-4">Avg. ₹/sq.ft</th>
                  <th className="p-4">Price Range</th>
                  <th className="p-4">Sample Size</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand">
                {data.localityStats.map((row) => (
                  <tr key={row.label}>
                    <td className="p-4 font-semibold text-ink">
                      {row.locality}, <span className="font-normal text-muted">{row.city}</span>
                    </td>
                    <td className="p-4 font-serif font-semibold">{formatINR(row.avgPrice)}</td>
                    <td className="p-4 font-mono">
                      ₹{row.avgPricePerSqFt.toLocaleString('en-IN')}
                    </td>
                    <td className="p-4 text-xs text-muted">
                      {formatINR(row.minPrice)} – {formatINR(row.maxPrice)}
                    </td>
                    <td className="p-4 font-mono text-xs">{row.sampleCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}

      {/* Embedded Home Loan Calculator */}
      <EmiCalculator initialPropertyPrice={data?.summary.avgPrice || 10_000_000} />
    </div>
  );
}
