'use client';

import 'maplibre-gl/dist/maplibre-gl.css';

import { LngLatBounds, Map as MapLibreMap, Marker, NavigationControl } from 'maplibre-gl';
import { useEffect, useRef, useState } from 'react';

import { useAnalytics } from '@/components/analytics/analytics-provider';
import { resolveMapStyle } from '@/components/maps/map-style';
import { ErrorState } from '@/components/ui/error-state';
import { cn } from '@/lib/utils/cn';

export type MapMarker = {
  id: string;
  latitude: number;
  longitude: number;
  label: string;
  sublabel?: string;
  href?: string;
  /** `project` — акцентна мітка комплексу, `poi` — точка інфраструктури */
  kind: 'project' | 'poi';
};

export type MapViewProps = {
  markers: MapMarker[];
  center?: { latitude: number; longitude: number };
  zoom?: number;
  className?: string;
  /** Джерело події для аналітики */
  source?: string;
};

function createMarkerElement(marker: MapMarker): HTMLElement {
  const isProject = marker.kind === 'project';
  const wrapper = document.createElement(marker.href ? 'a' : 'div');

  if (marker.href && wrapper instanceof HTMLAnchorElement) {
    wrapper.href = marker.href;
  }

  wrapper.className = [
    'oriel-marker',
    'flex items-center gap-2 rounded-full px-3 py-1.5 text-[12px] font-medium',
    'shadow-[0_8px_24px_rgba(38,37,31,0.18)] transition-transform duration-200',
    'hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2',
    isProject
      ? 'bg-[#4A5A44] text-[#F7F4EF] outline-[#4A5A44]'
      : 'bg-[rgba(252,251,248,0.94)] text-[#26251F] outline-[#4A5A44]',
  ].join(' ');

  wrapper.setAttribute(
    'aria-label',
    marker.sublabel ? `${marker.label}, ${marker.sublabel}` : marker.label,
  );

  const dot = document.createElement('span');
  dot.setAttribute('aria-hidden', 'true');
  dot.className = `block size-1.5 rounded-full ${isProject ? 'bg-[#F7F4EF]' : 'bg-[#4A5A44]'}`;

  const text = document.createElement('span');
  text.textContent = marker.label;

  wrapper.append(dot, text);
  return wrapper;
}

export default function MapView({
  markers,
  center,
  zoom = 12,
  className,
  source = 'map',
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const [failed, setFailed] = useState(false);
  const analytics = useAnalytics();

  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;

    const first = markers[0];
    const fallbackCenter =
      center ??
      (first
        ? { latitude: first.latitude, longitude: first.longitude }
        : { latitude: 50.44, longitude: 30.52 });

    // Помилка карти — подія зовнішньої системи, тому стан оновлюємо
    // відкладено: синхронний setState в тілі ефекту дає каскадний рендер.
    const reportFailure = () => queueMicrotask(() => setFailed(true));

    let map: MapLibreMap;

    try {
      map = new MapLibreMap({
        container,
        style: resolveMapStyle(process.env.NEXT_PUBLIC_MAP_STYLE_URL),
        center: [fallbackCenter.longitude, fallbackCenter.latitude],
        zoom,
        attributionControl: { compact: true },
        cooperativeGestures: true,
      });
    } catch {
      reportFailure();
      return;
    }

    mapRef.current = map;

    map.addControl(new NavigationControl({ showCompass: false }), 'bottom-right');
    map.on('error', reportFailure);

    for (const marker of markers) {
      new Marker({ element: createMarkerElement(marker) })
        .setLngLat([marker.longitude, marker.latitude])
        .addTo(map);
    }

    if (markers.length > 1) {
      const bounds = markers.reduce(
        (acc, marker) => acc.extend([marker.longitude, marker.latitude]),
        new LngLatBounds(
          [markers[0]!.longitude, markers[0]!.latitude],
          [markers[0]!.longitude, markers[0]!.latitude],
        ),
      );
      map.fitBounds(bounds, { padding: 80, maxZoom: 14, duration: 0 });
    }

    const handleInteraction = () => analytics.track('map_interaction', { source });
    map.once('dragstart', handleInteraction);
    map.once('zoomstart', handleInteraction);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [markers, center, zoom, analytics, source]);

  if (failed) {
    return (
      <ErrorState
        title="Карта недоступна"
        description="Не вдалося завантажити картографічні дані. Адреси комплексів доступні у списку поруч."
        className={cn('h-full', className)}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className={cn('h-full w-full', className)}
      role="application"
      aria-label="Карта розташування комплексів"
    />
  );
}
