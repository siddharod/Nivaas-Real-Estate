import { env } from '../config/env.js';
import { Property, type IProperty } from '../models/Property.js';
import { AppError } from '../utils/AppError.js';

export interface ParsedSearchIntent {
  purpose?: 'sale' | 'rent';
  propertyType?: 'apartment' | 'villa' | 'plot' | 'commercial';
  city?: string;
  locality?: string;
  bhk?: number;
  minPrice?: number;
  maxPrice?: number;
  amenities: string[];
  possessionStatus?: 'ready_to_move' | 'under_construction';
  keywords: string[];
}

export interface ExternalListingResult {
  title: string;
  url: string;
  domain: string;
  snippet: string;
  sourceName: string;
}

const KNOWN_CITIES = [
  'Mumbai',
  'Thane',
  'Navi Mumbai',
  'Pune',
  'Bengaluru',
  'Bangalore',
  'Hyderabad',
  'Delhi',
  'Gurugram',
  'Gurgaon',
  'Noida',
  'Chennai',
  'Kolkata',
  'Ahmedabad',
  'Goa',
];

const KNOWN_AMENITIES = [
  'Parking',
  'Gym',
  'Swimming Pool',
  'Power Backup',
  '24x7 Security',
  'Clubhouse',
  'Lift',
  'Garden',
  'CCTV',
  'Rainwater Harvesting',
  'Metro Connectivity',
];

async function fetchWithRetry(
  url: string,
  options: RequestInit,
  maxRetries = 2
): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, options);
      if (response.status === 429 || response.status >= 500) {
        if (attempt < maxRetries) {
          const delayMs = 400 * Math.pow(2, attempt);
          await new Promise((r) => setTimeout(r, delayMs));
          continue;
        }
      }
      return response;
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries) {
        const delayMs = 400 * Math.pow(2, attempt);
        await new Promise((r) => setTimeout(r, delayMs));
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error('External request failed');
}

export function parseIntentRuleBased(queryText: string): ParsedSearchIntent {
  const lower = queryText.toLowerCase();

  const purpose: ParsedSearchIntent['purpose'] = /\b(rent|lease|monthly)\b/.test(lower)
    ? 'rent'
    : /\b(buy|purchase|sale|under|crore|cr|lakh|lakhs)\b/.test(lower)
      ? 'sale'
      : undefined;

  let propertyType: ParsedSearchIntent['propertyType'];
  if (/\b(villa|bungalow|independent house)\b/.test(lower)) propertyType = 'villa';
  else if (/\b(plot|land)\b/.test(lower)) propertyType = 'plot';
  else if (/\b(commercial|office|shop|retail)\b/.test(lower)) propertyType = 'commercial';
  else if (/\b(apartment|flat|bhk|condo|residence)\b/.test(lower)) propertyType = 'apartment';

  const bhkMatch = lower.match(/(\d+)\s*bhk/);
  const bhk = bhkMatch ? Number(bhkMatch[1]) : undefined;

  let maxPrice: number | undefined;
  let minPrice: number | undefined;

  const underCr = lower.match(/(?:under|below|max|upto|up to)\s*(?:rs\.?|inr|₹)?\s*(\d+(?:\.\d+)?)\s*(?:crore|crores|cr)\b/);
  const underLakh = lower.match(/(?:under|below|max|upto|up to)\s*(?:rs\.?|inr|₹)?\s*(\d+(?:\.\d+)?)\s*(?:lakh|lakhs|lac|lacs|l)\b/);
  if (underCr) maxPrice = Math.round(Number(underCr[1]) * 10_000_000);
  else if (underLakh) maxPrice = Math.round(Number(underLakh[1]) * 100_000);

  const aboveCr = lower.match(/(?:above|over|min|from)\s*(?:rs\.?|inr|₹)?\s*(\d+(?:\.\d+)?)\s*(?:crore|crores|cr)\b/);
  const aboveLakh = lower.match(/(?:above|over|min|from)\s*(?:rs\.?|inr|₹)?\s*(\d+(?:\.\d+)?)\s*(?:lakh|lakhs|lac|lacs|l)\b/);
  if (aboveCr) minPrice = Math.round(Number(aboveCr[1]) * 10_000_000);
  else if (aboveLakh) minPrice = Math.round(Number(aboveLakh[1]) * 100_000);

  let city: string | undefined;
  for (const candidate of KNOWN_CITIES) {
    if (lower.includes(candidate.toLowerCase())) {
      city = candidate === 'Bangalore' ? 'Bengaluru' : candidate === 'Gurgaon' ? 'Gurugram' : candidate;
      break;
    }
  }

  const localityMatch = queryText.match(/\bin\s+([A-Z][a-zA-Z\s]{2,25})(?:\s+under|\s+with|\s+below|$)/);
  let locality: string | undefined;
  if (localityMatch) {
    const candidate = localityMatch[1].trim();
    if (!city || candidate.toLowerCase() !== city.toLowerCase()) {
      locality = candidate;
    }
  }

  const amenities = KNOWN_AMENITIES.filter((amenity) => {
    const token = amenity.toLowerCase();
    if (token === 'metro connectivity' && lower.includes('connectivity')) return true;
    return lower.includes(token);
  });

  const possessionStatus: ParsedSearchIntent['possessionStatus'] =
    /\bready\b/.test(lower)
      ? 'ready_to_move'
      : /\bunder construction\b/.test(lower)
        ? 'under_construction'
        : undefined;

  const keywords = lower
    .split(/\s+/)
    .map((w) => w.replace(/[^a-z0-9]/g, ''))
    .filter((w) => w.length >= 4 && !['find', 'with', 'under', 'good', 'near', 'crore', 'lakh'].includes(w));

  return {
    purpose,
    propertyType,
    city,
    locality,
    bhk,
    minPrice,
    maxPrice,
    amenities,
    possessionStatus,
    keywords: Array.from(new Set(keywords)).slice(0, 6),
  };
}

async function parseIntentWithGemini(queryText: string): Promise<ParsedSearchIntent | null> {
  if (!env.GEMINI_API_KEY) return null;

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;
    const prompt = `Extract Indian real estate search filters from this user query and return ONLY valid JSON with keys: purpose ("sale"|"rent"|null), propertyType ("apartment"|"villa"|"plot"|"commercial"|null), city (string|null), locality (string|null), bhk (number|null), minPrice (number in INR|null), maxPrice (number in INR|null), amenities (string[]), possessionStatus ("ready_to_move"|"under_construction"|null), keywords (string[]). Query: "${queryText}"`;

    const response = await fetchWithRetry(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.1 },
      }),
    });

    if (!response.ok) return null;
    const data = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;

    const parsed = JSON.parse(rawText) as Partial<ParsedSearchIntent>;
    return {
      purpose: parsed.purpose ?? undefined,
      propertyType: parsed.propertyType ?? undefined,
      city: parsed.city ?? undefined,
      locality: parsed.locality ?? undefined,
      bhk: typeof parsed.bhk === 'number' ? parsed.bhk : undefined,
      minPrice: typeof parsed.minPrice === 'number' ? parsed.minPrice : undefined,
      maxPrice: typeof parsed.maxPrice === 'number' ? parsed.maxPrice : undefined,
      amenities: Array.isArray(parsed.amenities) ? parsed.amenities : [],
      possessionStatus: parsed.possessionStatus ?? undefined,
      keywords: Array.isArray(parsed.keywords) ? parsed.keywords : [],
    };
  } catch {
    return null;
  }
}

function scoreProperty(property: IProperty, intent: ParsedSearchIntent) {
  let score = 45;
  const reasons: string[] = [];

  if (intent.city) {
    if (property.location.city.toLowerCase().includes(intent.city.toLowerCase())) {
      score += 18;
      reasons.push(`Located in ${property.location.city}`);
    }
  }

  if (intent.locality) {
    if (property.location.locality.toLowerCase().includes(intent.locality.toLowerCase())) {
      score += 12;
      reasons.push(`In preferred locality ${property.location.locality}`);
    }
  }

  if (intent.purpose && property.purpose === intent.purpose) {
    score += 8;
    reasons.push(`Available for ${property.purpose}`);
  }

  if (intent.propertyType && property.propertyType === intent.propertyType) {
    score += 8;
    reasons.push(`Matches ${property.propertyType} format`);
  }

  if (intent.bhk !== undefined && property.specs.bhk === intent.bhk) {
    score += 12;
    reasons.push(`${property.specs.bhk} BHK configuration`);
  }

  if (intent.maxPrice !== undefined) {
    if (property.price <= intent.maxPrice) {
      score += 12;
      reasons.push('Within your target budget');
    } else if (property.price <= intent.maxPrice * 1.15) {
      score += 4;
      reasons.push('Slightly above target budget (within 15%)');
    }
  }

  if (intent.amenities.length > 0) {
    const propAmenitiesLower = (property.amenities ?? []).map((a) => a.toLowerCase());
    const matched = intent.amenities.filter((req) =>
      propAmenitiesLower.some((pa) => pa.includes(req.toLowerCase()))
    );
    if (matched.length > 0) {
      score += Math.min(12, matched.length * 4);
      reasons.push(`Includes ${matched.join(', ')}`);
    }
  }

  return {
    matchScore: Math.min(99, score),
    matchReasons: reasons.length > 0 ? reasons : ['Matches general Nivaas availability'],
  };
}

async function discoverExternalWithFirecrawl(
  queryText: string
): Promise<ExternalListingResult[]> {
  if (!env.FIRECRAWL_API_KEY) return [];

  try {
    const response = await fetchWithRetry('https://api.firecrawl.dev/v1/search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.FIRECRAWL_API_KEY}`,
      },
      body: JSON.stringify({
        query: `${queryText} India real estate property`,
        limit: 5,
      }),
    });

    if (!response.ok) return [];
    const payload = (await response.json()) as {
      data?: Array<{ url?: string; title?: string; description?: string }>;
    };

    const seenUrls = new Set<string>();
    const results: ExternalListingResult[] = [];

    for (const item of payload.data ?? []) {
      if (!item.url || !item.title) continue;
      let parsedUrl: URL;
      try {
        parsedUrl = new URL(item.url);
      } catch {
        continue;
      }
      const normalizedUrl = `${parsedUrl.origin}${parsedUrl.pathname}`;
      if (seenUrls.has(normalizedUrl)) continue;
      seenUrls.add(normalizedUrl);

      results.push({
        title: item.title.trim().slice(0, 140),
        url: item.url,
        domain: parsedUrl.hostname.replace(/^www\./, ''),
        snippet: (item.description ?? 'Public external real estate listing').trim().slice(0, 220),
        sourceName: 'Firecrawl Web Discovery',
      });
    }

    return results;
  } catch {
    return [];
  }
}

export async function runAiPropertyDiscovery(params: {
  query: string;
  includeExternal?: boolean;
}) {
  if (!env.ENABLE_AI_HUB) {
    throw new AppError(
      'AI Property Hub is currently disabled.',
      503,
      'AI_HUB_DISABLED'
    );
  }

  const aiParsed = await parseIntentWithGemini(params.query);
  const fallbackParsed = parseIntentRuleBased(params.query);
  const intent: ParsedSearchIntent = {
    purpose: aiParsed?.purpose ?? fallbackParsed.purpose,
    propertyType: aiParsed?.propertyType ?? fallbackParsed.propertyType,
    city: aiParsed?.city ?? fallbackParsed.city,
    locality: aiParsed?.locality ?? fallbackParsed.locality,
    bhk: aiParsed?.bhk ?? fallbackParsed.bhk,
    minPrice: aiParsed?.minPrice ?? fallbackParsed.minPrice,
    maxPrice: aiParsed?.maxPrice ?? fallbackParsed.maxPrice,
    amenities:
      aiParsed?.amenities && aiParsed.amenities.length > 0
        ? aiParsed.amenities
        : fallbackParsed.amenities,
    possessionStatus: aiParsed?.possessionStatus ?? fallbackParsed.possessionStatus,
    keywords: fallbackParsed.keywords,
  };

  // Query active Nivaas listings
  const dbQuery: Record<string, unknown> = { status: 'active' };
  if (intent.purpose) dbQuery.purpose = intent.purpose;
  if (intent.propertyType) dbQuery.propertyType = intent.propertyType;
  if (intent.city) {
    const escapedCity = intent.city.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    dbQuery['location.city'] = new RegExp(escapedCity, 'i');
  }
  if (intent.bhk !== undefined) {
    dbQuery['specs.bhk'] = intent.bhk;
  }
  if (intent.maxPrice !== undefined) {
    dbQuery.price = { $lte: Math.round(intent.maxPrice * 1.15) };
  }

  const strictMatches = await Property.find(dbQuery)
    .populate('owner', 'name role agencyName isVerified')
    .limit(12)
    .lean();

  const rankedMatches = strictMatches
    .map((prop) => {
      const scoring = scoreProperty(prop as unknown as IProperty, intent);
      return {
        property: prop,
        matchScore: scoring.matchScore,
        matchReasons: scoring.matchReasons,
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);

  const matchedIds = new Set(rankedMatches.map((m) => m.property._id.toString()));

  // Suggest alternatives if fewer than 3 strong matches
  let alternatives: typeof rankedMatches = [];
  if (rankedMatches.length < 3) {
    const altDocs = await Property.find({
      status: 'active',
      _id: { $nin: Array.from(matchedIds) },
      ...(intent.purpose ? { purpose: intent.purpose } : {}),
    })
      .populate('owner', 'name role agencyName isVerified')
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(3)
      .lean();

    alternatives = altDocs.map((prop) => ({
      property: prop,
      ...scoreProperty(prop as unknown as IProperty, intent),
    }));
  }

  const externalResults = params.includeExternal
    ? await discoverExternalWithFirecrawl(params.query)
    : [];

  return {
    intent,
    aiProvider: aiParsed ? 'gemini-2.5-flash' : 'nivaas-intent-parser',
    matches: rankedMatches,
    alternatives,
    externalResults,
  };
}
