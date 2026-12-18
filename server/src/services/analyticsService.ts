import type { FilterQuery } from 'mongoose';
import { Property, type IProperty } from '../models/Property.js';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export interface PriceIntelligenceQuery {
  city?: string;
  locality?: string;
  purpose?: 'sale' | 'rent';
  propertyType?: 'apartment' | 'villa' | 'plot' | 'commercial';
  fromDate?: string;
  toDate?: string;
}

export async function getPriceIntelligence(query: PriceIntelligenceQuery) {
  const match: FilterQuery<IProperty> = {
    status: 'active',
    price: { $gt: 0 },
  };

  if (query.purpose) match.purpose = query.purpose;
  if (query.propertyType) match.propertyType = query.propertyType;
  if (query.city) match['location.city'] = new RegExp(escapeRegex(query.city), 'i');
  if (query.locality) {
    match['location.locality'] = new RegExp(escapeRegex(query.locality), 'i');
  }

  if (query.fromDate || query.toDate) {
    match.createdAt = {};
    if (query.fromDate) match.createdAt.$gte = new Date(query.fromDate);
    if (query.toDate) {
      const end = new Date(query.toDate);
      end.setHours(23, 59, 59, 999);
      match.createdAt.$lte = end;
    }
  }

  const [
    totalSampleSize,
    byLocality,
    byMonth,
    resVsComm,
    budgetBuckets,
    availableCities,
    summaryStats,
  ] = await Promise.all([
    Property.countDocuments(match),
    Property.aggregate<{
      _id: { city: string; locality: string };
      avgPrice: number;
      avgPricePerSqFt: number;
      minPrice: number;
      maxPrice: number;
      sampleCount: number;
    }>([
      { $match: match },
      {
        $group: {
          _id: { city: '$location.city', locality: '$location.locality' },
          avgPrice: { $avg: '$price' },
          avgPricePerSqFt: { $avg: '$pricePerSqFt' },
          minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' },
          sampleCount: { $sum: 1 },
        },
      },
      { $sort: { sampleCount: -1, avgPricePerSqFt: -1 } },
      { $limit: 12 },
    ]),
    Property.aggregate<{
      _id: string;
      avgPrice: number;
      avgPricePerSqFt: number;
      listingsCount: number;
    }>([
      { $match: match },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          avgPrice: { $avg: '$price' },
          avgPricePerSqFt: { $avg: '$pricePerSqFt' },
          listingsCount: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Property.aggregate<{
      _id: string;
      avgPrice: number;
      avgPricePerSqFt: number;
      sampleCount: number;
    }>([
      { $match: match },
      {
        $addFields: {
          segment: {
            $cond: [
              { $eq: ['$propertyType', 'commercial'] },
              'Commercial',
              'Residential',
            ],
          },
        },
      },
      {
        $group: {
          _id: '$segment',
          avgPrice: { $avg: '$price' },
          avgPricePerSqFt: { $avg: '$pricePerSqFt' },
          sampleCount: { $sum: 1 },
        },
      },
    ]),
    Property.aggregate<{ _id: number | string; count: number; avgPricePerSqFt: number }>([
      { $match: match },
      {
        $bucket: {
          groupBy: '$price',
          boundaries: [0, 5_000_000, 10_000_000, 25_000_000, 50_000_000],
          default: '5Cr+',
          output: {
            count: { $sum: 1 },
            avgPricePerSqFt: { $avg: '$pricePerSqFt' },
          },
        },
      },
    ]),
    Property.distinct('location.city', { status: 'active' }),
    Property.aggregate<{
      avgPrice: number;
      avgPricePerSqFt: number;
      medianCarpetArea: number;
    }>([
      { $match: match },
      {
        $group: {
          _id: null,
          avgPrice: { $avg: '$price' },
          avgPricePerSqFt: { $avg: '$pricePerSqFt' },
          medianCarpetArea: { $avg: '$specs.carpetArea' },
        },
      },
    ]),
  ]);

  const bucketLabels = new Map<string | number, string>([
    [0, 'Under ₹50 L'],
    [5_000_000, '₹50 L – ₹1 Cr'],
    [10_000_000, '₹1 Cr – ₹2.5 Cr'],
    [25_000_000, '₹2.5 Cr – ₹5 Cr'],
    ['5Cr+', 'Above ₹5 Cr'],
  ]);

  return {
    coverage: {
      totalSampleSize,
      citiesCount: availableCities.length,
      localitiesCount: byLocality.length,
      insufficientData: totalSampleSize < 2,
      disclaimer:
        'Figures are computed exclusively from active Nivaas platform listings matching your filters and represent platform sample insights—not official government circle rates or market appraisals.',
    },
    summary: {
      avgPrice: Math.round(summaryStats[0]?.avgPrice ?? 0),
      avgPricePerSqFt: Math.round(summaryStats[0]?.avgPricePerSqFt ?? 0),
      avgCarpetArea: Math.round(summaryStats[0]?.medianCarpetArea ?? 0),
    },
    availableCities: availableCities.sort(),
    localityStats: byLocality.map((item) => ({
      city: item._id.city,
      locality: item._id.locality,
      label: `${item._id.locality} (${item._id.city})`,
      avgPrice: Math.round(item.avgPrice),
      avgPricePerSqFt: Math.round(item.avgPricePerSqFt),
      minPrice: item.minPrice,
      maxPrice: item.maxPrice,
      sampleCount: item.sampleCount,
    })),
    priceTrends: byMonth.map((m) => ({
      month: m._id,
      avgPrice: Math.round(m.avgPrice),
      avgPricePerSqFt: Math.round(m.avgPricePerSqFt),
      listingsCount: m.listingsCount,
    })),
    segmentComparison: resVsComm.map((s) => ({
      segment: s._id,
      avgPrice: Math.round(s.avgPrice),
      avgPricePerSqFt: Math.round(s.avgPricePerSqFt),
      sampleCount: s.sampleCount,
    })),
    budgetAnalysis: budgetBuckets.map((b) => ({
      range: bucketLabels.get(b._id) ?? String(b._id),
      count: b.count,
      avgPricePerSqFt: Math.round(b.avgPricePerSqFt),
    })),
  };
}
