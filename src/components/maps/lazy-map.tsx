'use client';

import dynamic from 'next/dynamic';

import type { MapViewProps } from '@/components/maps/map-view';
import { MapSkeleton } from '@/components/ui/skeleton';

/**
 * Карта завантажується лише на клієнті й лише коли доходить черга —
 * MapLibre важкий і не повинен блокувати рендер сторінки.
 */
const MapView = dynamic(() => import('@/components/maps/map-view'), {
  ssr: false,
  loading: () => <MapSkeleton className="h-full w-full" />,
});

export function LazyMap(props: MapViewProps) {
  return <MapView {...props} />;
}
