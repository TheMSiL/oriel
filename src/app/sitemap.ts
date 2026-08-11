import type { MetadataRoute } from 'next';

import { SITE } from '@/data/site';
import { getApartmentPublicIds } from '@/server/queries/apartments';
import { getCommercialPublicIds } from '@/server/queries/commercial';
import { getNewsSlugs } from '@/server/queries/news';
import { getOfferSlugs } from '@/server/queries/offers';
import { getProjectSlugs } from '@/server/queries/projects';

export const revalidate = 3600;

/**
 * Sitemap збирається з бази.
 *
 * Не включаємо: сторінку порівняння (персональна), URL із фільтрами
 * (canonical веде на чистий каталог), модальні стани та внутрішній API.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = (path: string) => new URL(path, SITE.url).toString();
  const now = new Date();

  const [projectSlugs, apartmentIds, commercialIds, newsSlugs, offerSlugs] = await Promise.all([
    getProjectSlugs(),
    getApartmentPublicIds(),
    getCommercialPublicIds(),
    getNewsSlugs(),
    getOfferSlugs(),
  ]);

  const staticPages: MetadataRoute.Sitemap = [
    { url: url('/'), lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: url('/projects'), lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: url('/apartments'), lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: url('/commercial'), lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: url('/offers'), lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: url('/news'), lastModified: now, changeFrequency: 'weekly', priority: 0.6 },
    { url: url('/about'), lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: url('/contacts'), lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: url('/privacy'), lastModified: now, changeFrequency: 'yearly', priority: 0.2 },
    { url: url('/terms'), lastModified: now, changeFrequency: 'yearly', priority: 0.2 },
  ];

  const projectPages: MetadataRoute.Sitemap = projectSlugs.flatMap((slug) => [
    { url: url(`/projects/${slug}`), lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    {
      url: url(`/projects/${slug}/apartments`),
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: url(`/projects/${slug}/gallery`),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: url(`/projects/${slug}/construction`),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: url(`/projects/${slug}/documents`),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
  ]);

  // Квартири індексуються всі, включно з проданими: URL лишається живим,
  // сторінка показує статус і схожі планування
  const apartmentPages: MetadataRoute.Sitemap = apartmentIds.map((id) => ({
    url: url(`/apartments/${id}`),
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.5,
  }));

  const commercialPages: MetadataRoute.Sitemap = commercialIds.map((id) => ({
    url: url(`/commercial/${id}`),
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.5,
  }));

  const newsPages: MetadataRoute.Sitemap = newsSlugs.map((slug) => ({
    url: url(`/news/${slug}`),
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.5,
  }));

  const offerPages: MetadataRoute.Sitemap = offerSlugs.map((slug) => ({
    url: url(`/offers/${slug}`),
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.6,
  }));

  return [
    ...staticPages,
    ...projectPages,
    ...apartmentPages,
    ...commercialPages,
    ...newsPages,
    ...offerPages,
  ];
}
