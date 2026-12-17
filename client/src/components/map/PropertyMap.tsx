import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Property } from '../../types/property';
import { formatINR } from '../../utils/currency';

interface PropertyMapProps {
  properties: Property[];
  selectedPropertyId?: string | null;
  onSelectProperty?: (property: Property) => void;
  heightClass?: string;
  zoom?: number;
}

export function PropertyMap({
  properties,
  selectedPropertyId,
  onSelectProperty,
  heightClass = 'h-80',
  zoom = 12,
}: PropertyMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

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
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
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
        html: `<div style="background:${isSelected ? '#35483D' : '#A66A45'};color:#fff;padding:4px 9px;border-radius:999px;font-size:11px;font-weight:700;white-space:nowrap;border:2px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,0.22);transform:${isSelected ? 'scale(1.12)' : 'scale(1)'};">${formatINR(property.price)}</div>`,
        iconSize: [78, 28],
        iconAnchor: [39, 14],
      });

      const marker = L.marker([lat, lng], { icon: markerIcon });
      const imgUrl =
        property.images?.[0]?.url ||
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=70';

      const popupHtml = `
        <div style="width:210px;font-family:'Plus Jakarta Sans',sans-serif;">
          <img src="${imgUrl}" alt="" style="width:100%;height:100px;object-fit:cover;border-radius:6px;margin-bottom:8px;" />
          <div style="font-weight:700;font-size:13px;color:#202321;margin-bottom:2px;">${formatINR(property.price)}</div>
          <div style="font-size:12px;font-weight:600;color:#202321;line-height:1.3;margin-bottom:4px;">${property.title}</div>
          <div style="font-size:11px;color:#77766F;margin-bottom:8px;">${property.location.locality}, ${property.location.city}</div>
          <a href="/properties/${property.slug || property._id}" style="display:inline-block;background:#A66A45;color:#fff;text-decoration:none;font-size:11px;font-weight:600;padding:5px 10px;border-radius:6px;">View Residence</a>
        </div>
      `;

      marker.bindPopup(popupHtml);
      marker.on('click', () => {
        onSelectProperty?.(property);
      });

      marker.addTo(layer);
      bounds.push([lat, lng]);
    }

    if (bounds.length === 1) {
      map.setView(bounds[0], Math.max(zoom, 13));
    } else if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
    }
  }, [properties, selectedPropertyId, onSelectProperty, zoom]);

  return (
    <div
      ref={containerRef}
      className={`w-full overflow-hidden rounded-2xl border border-sand bg-subtle ${heightClass}`}
    />
  );
}
