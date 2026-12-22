import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Layers, LocateFixed, Trash2, Undo2 } from 'lucide-react';
import type { LatLng } from '../types/baghito';
import { calculatePolygonAreaM2, formatNumberFa } from '../lib/format';

export interface MapPin {
  id: string;
  lat: number;
  lng: number;
  titleFa: string;
  subtitleFa?: string;
  color?: string;
}

export interface CoveragePolygonOverlay {
  id: string;
  nameFa: string;
  polygon: LatLng[];
  isActive: boolean;
}

interface DezfulMapProps {
  center?: LatLng;
  zoom?: number;
  heightClass?: string;
  pins?: MapPin[];
  polygon?: LatLng[];
  coveragePolygons?: CoveragePolygonOverlay[];
  mode?: 'view' | 'pick-pin' | 'draw-polygon';
  onPinChange?: (pos: LatLng) => void;
  onPolygonChange?: (pts: LatLng[], calculatedAreaM2: number) => void;
  defaultLayer?: 'street' | 'satellite';
  showControls?: boolean;
}

const STREET_TILE = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const SATELLITE_TILE =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

function createCustomMarkerIcon(color = '#1B4332') {
  return L.divIcon({
    className: 'baghito-marker',
    html: `<div style="width:26px;height:26px;border-radius:9999px;background:${color};border:3px solid #FFFFFF;box-shadow:0 4px 12px rgba(27,67,50,0.35);"></div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  });
}

export const DezfulMap: React.FC<DezfulMapProps> = ({
  center = { lat: 32.3811, lng: 48.4058 },
  zoom = 12,
  heightClass = 'h-[380px]',
  pins = [],
  polygon = [],
  coveragePolygons = [],
  mode = 'view',
  onPinChange,
  onPolygonChange,
  defaultLayer = 'street',
  showControls = true,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const overlayGroupRef = useRef<L.LayerGroup | null>(null);
  const [layer, setLayer] = useState<'street' | 'satellite'>(defaultLayer);
  const [locating, setLocating] = useState(false);

  const modeRef = useRef(mode);
  modeRef.current = mode;
  const polygonRef = useRef(polygon);
  polygonRef.current = polygon;
  const onPinRef = useRef(onPinChange);
  onPinRef.current = onPinChange;
  const onPolyRef = useRef(onPolygonChange);
  onPolyRef.current = onPolygonChange;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: [center.lat, center.lng],
      zoom,
      zoomControl: true,
      scrollWheelZoom: false,
    });

    tileLayerRef.current = L.tileLayer(layer === 'satellite' ? SATELLITE_TILE : STREET_TILE, {
      attribution: layer === 'satellite' ? 'Esri World Imagery' : 'OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    overlayGroupRef.current = L.layerGroup().addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      const nextPt = { lat: Number(e.latlng.lat.toFixed(6)), lng: Number(e.latlng.lng.toFixed(6)) };
      if (modeRef.current === 'pick-pin' && onPinRef.current) {
        onPinRef.current(nextPt);
      } else if (modeRef.current === 'draw-polygon' && onPolyRef.current) {
        const updated = [...polygonRef.current, nextPt];
        onPolyRef.current(updated, calculatePolygonAreaM2(updated));
      }
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.setView([center.lat, center.lng], zoom, { animate: true });
  }, [center.lat, center.lng, zoom]);

  useEffect(() => {
    if (!mapRef.current) return;
    if (tileLayerRef.current) {
      mapRef.current.removeLayer(tileLayerRef.current);
    }
    tileLayerRef.current = L.tileLayer(layer === 'satellite' ? SATELLITE_TILE : STREET_TILE, {
      attribution: layer === 'satellite' ? 'Esri World Imagery' : 'OpenStreetMap',
      maxZoom: 19,
    }).addTo(mapRef.current);
    tileLayerRef.current.bringToBack();
  }, [layer]);

  useEffect(() => {
    const group = overlayGroupRef.current;
    if (!group) return;
    group.clearLayers();

    coveragePolygons.forEach((area) => {
      if (area.polygon.length < 3) return;
      const poly = L.polygon(
        area.polygon.map((p) => [p.lat, p.lng] as [number, number]),
        {
          color: area.isActive ? '#40916C' : '#9CA3AF',
          fillColor: area.isActive ? '#74C69D' : '#D1D5DB',
          fillOpacity: area.isActive ? 0.14 : 0.1,
          weight: 1.5,
          dashArray: '5 5',
        },
      ).addTo(group);
      poly.bindTooltip(area.nameFa, { direction: 'center' });
    });

    if (polygon.length >= 2) {
      if (polygon.length >= 3) {
        L.polygon(
          polygon.map((p) => [p.lat, p.lng] as [number, number]),
          {
            color: '#1B4332',
            fillColor: '#40916C',
            fillOpacity: 0.28,
            weight: 2.5,
          },
        ).addTo(group);
      } else {
        L.polyline(
          polygon.map((p) => [p.lat, p.lng] as [number, number]),
          { color: '#1B4332', weight: 2.5, dashArray: '6 4' },
        ).addTo(group);
      }
      polygon.forEach((pt, idx) => {
        L.circleMarker([pt.lat, pt.lng], {
          radius: 5,
          color: '#FFFFFF',
          weight: 2,
          fillColor: idx === 0 ? '#D4A574' : '#1B4332',
          fillOpacity: 1,
        }).addTo(group);
      });
    }

    pins.forEach((pin) => {
      const marker = L.marker([pin.lat, pin.lng], {
        icon: createCustomMarkerIcon(pin.color || '#1B4332'),
      }).addTo(group);
      const html = `
        <div style="font-family:Vazirmatn,sans-serif;min-width:150px;">
          <strong style="color:#081C15;font-size:13px;display:block;">${pin.titleFa}</strong>
          ${pin.subtitleFa ? `<span style="color:#5F5B55;font-size:12px;display:block;margin-top:4px;">${pin.subtitleFa}</span>` : ''}
        </div>
      `;
      marker.bindPopup(html);
    });
  }, [pins, polygon, coveragePolygons]);

  const handleGPS = () => {
    if (!navigator.geolocation || !onPinChange) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const pt = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        onPinChange(pt);
        mapRef.current?.setView([pt.lat, pt.lng], 16, { animate: true });
      },
      () => {
        setLocating(false);
        // Fallback smoothly to Benjafar Dezful demo coordinate
        const fallback = { lat: 32.4269, lng: 48.4366 };
        onPinChange(fallback);
        mapRef.current?.setView([fallback.lat, fallback.lng], 15, { animate: true });
      },
      { timeout: 6000 },
    );
  };

  const area = calculatePolygonAreaM2(polygon);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#E8E0D5] bg-[#EDE7DC]">
      <div ref={containerRef} className={`${heightClass} w-full`} />

      {showControls && (
        <div className="absolute top-3 left-3 z-[400] flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setLayer((prev) => (prev === 'street' ? 'satellite' : 'street'))}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-3 py-2 text-xs font-medium text-[#1B4332] shadow-sm backdrop-blur hover:bg-white transition-colors whitespace-nowrap shrink-0"
          >
            <Layers className="h-3.5 w-3.5" />
            {layer === 'street' ? 'نمای ماهواره‌ای' : 'نمای نقشه'}
          </button>

          {mode === 'pick-pin' && onPinChange && (
            <button
              type="button"
              onClick={handleGPS}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] px-3 py-2 text-xs font-medium text-white shadow-sm hover:bg-[#2D6A4F] transition-colors whitespace-nowrap shrink-0"
            >
              <LocateFixed className="h-3.5 w-3.5" />
              {locating ? 'در حال دریافت...' : 'موقعیت فعلی من'}
            </button>
          )}

          {mode === 'draw-polygon' && onPolygonChange && polygon.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => {
                  const next = polygon.slice(0, -1);
                  onPolygonChange(next, calculatePolygonAreaM2(next));
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-3 py-2 text-xs font-medium text-[#1A1A1A] shadow-sm hover:bg-white whitespace-nowrap shrink-0"
              >
                <Undo2 className="h-3.5 w-3.5" />
                حذف آخرین نقطه
              </button>
              <button
                type="button"
                onClick={() => onPolygonChange([], 0)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-3 py-2 text-xs font-medium text-[#C1121F] shadow-sm hover:bg-white whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" />
                پاک کردن
              </button>
            </>
          )}
        </div>
      )}

      {mode === 'draw-polygon' && (
        <div className="absolute bottom-3 right-3 z-[400] rounded-lg bg-[#081C15]/85 px-3.5 py-2 text-xs text-white backdrop-blur">
          {polygon.length < 3 ? (
            <span>برای ترسیم محدوده باغ، حداقل ۳ گوشه را روی نقشه کلیک کنید.</span>
          ) : (
            <span className="tabular-nums">
              مساحت تخمینی محدوده: {formatNumberFa(area)} متر مربع ({formatNumberFa(polygon.length)} نقطه)
            </span>
          )}
        </div>
      )}
    </div>
  );
};
