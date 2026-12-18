import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { NearbyAmenityItem, Property } from '../../types/property';
import { formatINR } from '../../utils/currency';

export interface MapBounds {
  neLat: number;
  neLng: number;
  swLat: number;
  swLng: number;
}

interface PropertyMapProps {
  properties: Property[];
  selectedPropertyId?: string | null;
  onSelectProperty?: (property: Property) => void;
  onBoundsChange?: (bounds: MapBounds) => void;
  amenities?: NearbyAmenityItem[];
  heightClass?: string;
  zoom?: number;
  fitToProperties?: boolean;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeImageUrl(url?: string): string {
  const fallback =
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=70';
  if (!url) return fallback;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // ignore malformed URL
  }
  return fallback;
}

const AMENITY_BADGE_COLOR: Record<NearbyAmenityItem['category'], string> = {
  school: '#2563eb',
  hospital: '#dc2626',
  metro: '#35483D',
  railway: '#0f766e',
  bus_stop: '#d97706',
  shopping: '#7c3aed',
};

export function PropertyMap({
  properties,
  selectedPropertyId,
  onSelectProperty,
  onBoundsChange,
  amenities = [],
  heightClass = 'h-80',
  zoom = 12,
  fitToProperties = true,
}: PropertyMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const amenitiesLayerRef = useRef<L.LayerGroup | null>(null);
  const suppressMoveEndRef = useRef(false);
  const onBoundsChangeRef = useRef(onBoundsChange);
  onBoundsChangeRef.current = onBoundsChange;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [19.076, 72.8777],
      zoom,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    amenitiesLayerRef.current = L.layerGroup().addTo(map);

    map.on('moveend', () => {
      if (suppressMoveEndRef.current) {
        suppressMoveEndRef.current = false;
        return;
      }
      if (onBoundsChangeRef.current) {
        const b = map.getBounds();
        onBoundsChangeRef.current({
          neLat: b.getNorthEast().lat,
          neLng: b.getNorthEast().lng,
          swLat: b.getSouthWest().lat,
          swLng: b.getSouthWest().lng,
        });
      }
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      amenitiesLayerRef.current = null;
    };
  }, [zoom]);

  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    const bounds: L.LatLngTuple[] = [];

    for (const property of properties) {
      const coords = property.location?.coordinates?.coordinates;
      if (!coords || coords.length !== 2) continue;
      const [lng, lat] = coords;
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

      const isSelected = selectedPropertyId === property._id;
      const markerIcon = L.divIcon({
        className: 'nivaas-map-pin',
        html: `<div style="background:${isSelected ? '#35483D' : '#A66A45'};color:#fff;padding:4px 9px;border-radius:999px;font-size:11px;font-weight:700;white-space:nowrap;border:2px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,0.22);transform:${isSelected ? 'scale(1.12)' : 'scale(1)'};">${escapeHtml(formatINR(property.price))}</div>`,
        iconSize: [78, 28],
        iconAnchor: [39, 14],
      });

      const marker = L.marker([lat, lng], { icon: markerIcon });
      const imgUrl = escapeHtml(sanitizeImageUrl(property.images?.[0]?.url));
      const safeTitle = escapeHtml(property.title);
      const safeLoc = escapeHtml(`${property.location.locality}, ${property.location.city}`);
      const safeSlug = encodeURIComponent(property.slug || property._id);
      const safePrice = escapeHtml(formatINR(property.price));

      const popupHtml = `
        <div style="width:210px;font-family:'Plus Jakarta Sans',sans-serif;">
          <img src="${imgUrl}" alt="" style="width:100%;height:100px;object-fit:cover;border-radius:6px;margin-bottom:8px;" />
          <div style="font-weight:700;font-size:13px;color:#202321;margin-bottom:2px;">${safePrice}</div>
          <div style="font-size:12px;font-weight:600;color:#202321;line-height:1.3;margin-bottom:4px;">${safeTitle}</div>
          <div style="font-size:11px;color:#77766F;margin-bottom:8px;">${safeLoc}</div>
          <a href="/properties/${safeSlug}" style="display:inline-block;background:#A66A45;color:#fff;text-decoration:none;font-size:11px;font-weight:600;padding:5px 10px;border-radius:6px;">View Residence</a>
        </div>
      `;

      marker.bindPopup(popupHtml);
      marker.on('click', () => {
        onSelectProperty?.(property);
      });

      marker.addTo(layer);
      bounds.push([lat, lng]);
    }

    if (fitToProperties && bounds.length > 0) {
      suppressMoveEndRef.current = true;
      if (bounds.length === 1) {
        map.setView(bounds[0], Math.max(zoom, 13));
      } else {
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
      }
    }
  }, [properties, selectedPropertyId, onSelectProperty, zoom, fitToProperties]);

  useEffect(() => {
    const layer = amenitiesLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    for (const item of amenities) {
      const color = AMENITY_BADGE_COLOR[item.category] ?? '#35483D';
      const icon = L.divIcon({
        className: 'nivaas-amenity-pin',
        html: `<div style="width:12px;height:12px;border-radius:999px;background:${color};border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.3);"></div>`,
        iconSize: [12, 12],
        iconAnchor: [6, 6],
      });

      const marker = L.marker([item.lat, item.lng], { icon });
      marker.bindPopup(
        `<div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:12px;"><strong>${escapeHtml(item.name)}</strong><br/><span style="color:#77766F;text-transform:capitalize;">${escapeHtml(item.category.replace('_', ' '))} &bull; ${item.distanceMeters} m</span></div>`
      );
      marker.addTo(layer);
    }
  }, [amenities]);

  return (
    <div
      ref={containerRef}
      className={`w-full overflow-hidden rounded-2xl border border-sand bg-subtle ${heightClass}`}
    />
  );
}
