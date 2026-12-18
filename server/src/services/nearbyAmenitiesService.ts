import { env } from '../config/env.js';

export type NearbyAmenityCategory =
  | 'school'
  | 'hospital'
  | 'metro'
  | 'railway'
  | 'bus_stop'
  | 'shopping';

export interface NearbyAmenityItem {
  id: string;
  name: string;
  category: NearbyAmenityCategory;
  distanceMeters: number;
  lat: number;
  lng: number;
}

interface CacheEntry {
  expiresAt: number;
  items: NearbyAmenityItem[];
}

const CACHE_TTL_MS = 30 * 60 * 1000;
const amenityCache = new Map<string, CacheEntry>();

function haversineMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function classifyElement(tags: Record<string, string>): NearbyAmenityCategory | null {
  if (tags.amenity === 'school' || tags.amenity === 'college') return 'school';
  if (tags.amenity === 'hospital' || tags.amenity === 'clinic') return 'hospital';
  if (tags.station === 'subway' || tags.railway === 'subway_entrance') return 'metro';
  if (tags.railway === 'station' || tags.railway === 'halt') return 'railway';
  if (tags.highway === 'bus_stop' || tags.amenity === 'bus_station') return 'bus_stop';
  if (tags.shop === 'mall' || tags.shop === 'supermarket') return 'shopping';
  return null;
}

export async function getNearbyAmenities(
  lat: number,
  lng: number,
  radiusMeters = 2000
): Promise<{ items: NearbyAmenityItem[]; source: 'osm_overpass' | 'unavailable' }> {
  const key = `${lat.toFixed(3)},${lng.toFixed(3)},${radiusMeters}`;
  const cached = amenityCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return { items: cached.items, source: 'osm_overpass' };
  }

  // Skip external Overpass network calls in automated unit/integration tests
  if (env.isTest) {
    return { items: [], source: 'unavailable' };
  }

  const overpassQuery = `
    [out:json][timeout:8];
    (
      node["amenity"~"school|hospital"](around:${radiusMeters},${lat},${lng});
      node["railway"~"station|subway_entrance"](around:${radiusMeters},${lat},${lng});
      node["highway"="bus_stop"](around:${Math.min(radiusMeters, 1200)},${lat},${lng});
      node["shop"~"mall|supermarket"](around:${radiusMeters},${lat},${lng});
    );
    out body 40;
  `;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const response = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'NivaasRealEstateMarketplace/1.0',
      },
      body: `data=${encodeURIComponent(overpassQuery)}`,
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!response.ok) {
      return { items: [], source: 'unavailable' };
    }

    const payload = (await response.json()) as {
      elements?: Array<{
        id: number;
        lat: number;
        lon: number;
        tags?: Record<string, string>;
      }>;
    };

    const items: NearbyAmenityItem[] = [];
    const seen = new Set<string>();

    for (const el of payload.elements ?? []) {
      if (!el.tags?.name || !Number.isFinite(el.lat) || !Number.isFinite(el.lon)) {
        continue;
      }
      const category = classifyElement(el.tags);
      if (!category) continue;
      const dedupeKey = `${category}:${el.tags.name.toLowerCase()}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);

      items.push({
        id: String(el.id),
        name: el.tags.name,
        category,
        distanceMeters: haversineMeters(lat, lng, el.lat, el.lon),
        lat: el.lat,
        lng: el.lon,
      });
    }

    const sorted = items.sort((a, b) => a.distanceMeters - b.distanceMeters).slice(0, 18);
    amenityCache.set(key, {
      expiresAt: Date.now() + CACHE_TTL_MS,
      items: sorted,
    });

    return { items: sorted, source: 'osm_overpass' };
  } catch {
    return { items: [], source: 'unavailable' };
  }
}
