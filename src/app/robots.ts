import type { MetadataRoute } from 'next';

import { SITE } from '@/data/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          // Персональна сторінка — індексувати нічого
          '/apartments/compare',
          // Відфільтровані вибірки: canonical веде на чистий каталог
          '/apartments?',
          '/commercial?',
        ],
      },
    ],
    sitemap: new URL('/sitemap.xml', SITE.url).toString(),
    host: SITE.url,
  };
}
