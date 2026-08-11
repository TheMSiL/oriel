import type { Metadata } from 'next';
import { Suspense } from 'react';

import { JsonLd } from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { Container } from '@/components/ui/container';
import { Pagination } from '@/components/ui/pagination';
import { SectionHeading } from '@/components/ui/section-heading';
import { ApartmentCatalogSkeleton } from '@/components/ui/skeleton';
import { ApartmentCatalog } from '@/features/apartment-search/catalog';
import { CompareBar } from '@/features/apartment-comparison/compare-bar';
import {
  hasActiveFilters,
  parseApartmentSearchParams,
  serializeApartmentSearchParams,
  type RawSearchParams,
} from '@/lib/search/apartment-params';
import { breadcrumbJsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';
import { getApartmentFacets, searchApartments } from '@/server/queries/apartments';

type PageProps = { searchParams: Promise<RawSearchParams> };

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const params = parseApartmentSearchParams(await searchParams);

  // Фільтровані сторінки не індексуються, canonical веде на чистий каталог
  return buildMetadata({
    title: 'Каталог квартир ORIEL',
    description:
      'Пошук квартир у чотирьох комплексах ORIEL: фільтри за кімнатністю, площею, поверхом, ціною та видом з вікон. Планування, статуси й актуальні ціни.',
    path: '/apartments',
    noindex: hasActiveFilters(params) || params.page > 1,
  });
}

export default async function ApartmentsPage({ searchParams }: PageProps) {
  const raw = await searchParams;
  const params = parseApartmentSearchParams(raw);

  const [result, facets] = await Promise.all([searchApartments(params), getApartmentFacets()]);

  const hrefForPage = (page: number) => {
    const query = serializeApartmentSearchParams({ ...params, page });
    return query ? `/apartments?${query}` : '/apartments';
  };

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Головна', path: '/' },
          { name: 'Квартири', path: '/apartments' },
        ])}
      />

      <Container size="wide" className="pt-[calc(var(--header-h)+2rem)] pb-12">
        <Breadcrumbs
          items={[{ label: 'Головна', href: '/' }, { label: 'Квартири' }]}
          className="mb-8"
        />

        <SectionHeading
          eyebrow="Каталог"
          level="h1"
          title="Знайдіть свій сценарій дня"
          description="Фільтрація виконується на сервері, а стан фільтрів зберігається в адресі сторінки — результат можна переслати або зберегти в закладки."
          className="mb-8 lg:mb-10"
        />

        <Suspense fallback={<ApartmentCatalogSkeleton />}>
          <ApartmentCatalog
            apartments={result.items}
            total={result.total}
            facets={facets}
            pagination={
              <Pagination
                page={result.page}
                pageCount={result.pageCount}
                hrefForPage={hrefForPage}
                className="pt-4"
              />
            }
          />
        </Suspense>
      </Container>

      <CompareBar />
    </>
  );
}
