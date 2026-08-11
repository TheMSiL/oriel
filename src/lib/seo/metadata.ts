import type { Metadata } from 'next';

import { SITE } from '@/data/site';

type PageMetaInput = {
  title: string;
  description: string;
  /** Шлях без домену, напр. `/projects/verde` */
  path: string;
  image?: string;
  type?: 'website' | 'article';
  publishedTime?: string;
  noindex?: boolean;
};

/**
 * Єдина точка формування metadata.
 * Canonical завжди без query-параметрів — фільтровані URL не індексуються.
 */
export function buildMetadata({
  title,
  description,
  path,
  image,
  type = 'website',
  publishedTime,
  noindex = false,
}: PageMetaInput): Metadata {
  const canonicalPath = path.split('?')[0] ?? path;
  const ogImage = image ?? '/images/og-default.svg';

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
      languages: { uk: canonicalPath },
    },
    openGraph: {
      type,
      locale: SITE.locale,
      siteName: SITE.nameFull,
      url: canonicalPath,
      title,
      description,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
      ...(publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
    robots: noindex
      ? { index: false, follow: true }
      : {
          index: true,
          follow: true,
          googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
        },
  };
}

export function absoluteUrl(path: string): string {
  return new URL(path, SITE.url).toString();
}
