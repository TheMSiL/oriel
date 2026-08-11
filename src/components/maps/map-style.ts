import type { StyleSpecification } from 'maplibre-gl';

/**
 * Вбудований растровий стиль на випадок, коли `MAP_STYLE_URL` не заданий.
 *
 * Свідомо використовується підкладка **без підписів**: райони та об'єкти
 * інфраструктури в проєкті вигадані, тому реальні топоніми на карті
 * суперечили б контенту. Геометрія міста лишається як контекст,
 * усі назви наносяться нашими власними мітками.
 */
export const FALLBACK_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    basemap: {
      type: 'raster',
      tiles: [
        'https://a.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}@2x.png',
        'https://b.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}@2x.png',
        'https://c.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}@2x.png',
      ],
      tileSize: 256,
      maxzoom: 19,
      attribution: '© OpenStreetMap contributors © CARTO',
    },
  },
  layers: [
    {
      id: 'background',
      type: 'background',
      paint: { 'background-color': '#EFE7DA' },
    },
    {
      id: 'basemap',
      type: 'raster',
      source: 'basemap',
      paint: {
        'raster-opacity': 0.88,
        'raster-saturation': -0.35,
        'raster-contrast': -0.08,
        'raster-brightness-min': 0.06,
      },
    },
  ],
};

export function resolveMapStyle(styleUrl?: string): string | StyleSpecification {
  return styleUrl && styleUrl.length > 0 ? styleUrl : FALLBACK_STYLE;
}
