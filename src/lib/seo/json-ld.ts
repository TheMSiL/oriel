import { SITE } from '@/data/site';
import { absoluteUrl } from '@/lib/seo/metadata';
import type { ApartmentDetailDto, NewsArticleDto, ProjectDetailDto } from '@/types';

type JsonLd = Record<string, unknown>;

export function organizationJsonLd(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': absoluteUrl('/#organization'),
    name: SITE.nameFull,
    legalName: SITE.legalName,
    url: SITE.url,
    logo: absoluteUrl('/images/og-default.svg'),
    slogan: SITE.tagline,
    description: SITE.description,
    telephone: SITE.phone,
    email: SITE.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: SITE.address,
      addressCountry: 'UA',
    },
  };
}

export function websiteJsonLd(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': absoluteUrl('/#website'),
    url: SITE.url,
    name: SITE.nameFull,
    inLanguage: 'uk-UA',
    publisher: { '@id': absoluteUrl('/#organization') },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function apartmentComplexJsonLd(project: ProjectDetailDto): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'ApartmentComplex',
    '@id': absoluteUrl(`/projects/${project.slug}#complex`),
    name: `ЖК ${project.name}`,
    description: project.description,
    url: absoluteUrl(`/projects/${project.slug}`),
    image: absoluteUrl(project.heroImage),
    numberOfAccommodationUnits: project.apartmentsTotal,
    numberOfAvailableAccommodationUnits: project.availableCount,
    petsAllowed: true,
    address: {
      '@type': 'PostalAddress',
      streetAddress: project.address,
      addressLocality: project.district,
      addressCountry: 'UA',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: project.latitude,
      longitude: project.longitude,
    },
    developer: { '@id': absoluteUrl('/#organization') },
    amenityFeature: project.highlights.map((highlight) => ({
      '@type': 'LocationFeatureSpecification',
      name: highlight.title,
      value: highlight.value,
    })),
  };
}

export function faqJsonLd(faqs: { question: string; answer: string }[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  };
}

export function residenceJsonLd(apartment: ApartmentDetailDto): JsonLd {
  const availability =
    apartment.status === 'AVAILABLE'
      ? 'https://schema.org/InStock'
      : apartment.status === 'RESERVED'
        ? 'https://schema.org/PreOrder'
        : 'https://schema.org/SoldOut';

  return {
    '@context': 'https://schema.org',
    '@type': 'Apartment',
    '@id': absoluteUrl(`/apartments/${apartment.publicId}#residence`),
    name: `${apartment.rooms === 0 ? 'Студія' : `${apartment.rooms}-кімнатна квартира`}, ${apartment.area} м², ЖК ${apartment.projectName}`,
    url: absoluteUrl(`/apartments/${apartment.publicId}`),
    image: absoluteUrl(apartment.planImage),
    numberOfRooms: apartment.rooms,
    floorLevel: apartment.floorNumber,
    floorSize: { '@type': 'QuantitativeValue', value: apartment.area, unitCode: 'MTK' },
    address: {
      '@type': 'PostalAddress',
      addressLocality: apartment.projectDistrict,
      addressCountry: 'UA',
    },
    containedInPlace: {
      '@type': 'ApartmentComplex',
      name: `ЖК ${apartment.projectName}`,
      url: absoluteUrl(`/projects/${apartment.projectSlug}`),
    },
    offers: {
      '@type': 'Offer',
      price: Math.round(apartment.priceMinor / 100),
      priceCurrency: 'UAH',
      availability,
      url: absoluteUrl(`/apartments/${apartment.publicId}`),
      seller: { '@id': absoluteUrl('/#organization') },
    },
  };
}

export function articleJsonLd(article: NewsArticleDto): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.excerpt,
    image: absoluteUrl(article.coverImage),
    datePublished: article.publishedAt,
    dateModified: article.publishedAt,
    author: { '@id': absoluteUrl('/#organization') },
    publisher: { '@id': absoluteUrl('/#organization') },
    mainEntityOfPage: absoluteUrl(`/news/${article.slug}`),
    inLanguage: 'uk-UA',
  };
}
