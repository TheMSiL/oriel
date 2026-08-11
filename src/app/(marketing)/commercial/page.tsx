import type { Metadata } from 'next';

import { CommercialCard } from '@/components/commercial/commercial-card';
import { JsonLd } from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { EmptyState } from '@/components/ui/empty-state';
import { SectionHeading } from '@/components/ui/section-heading';
import { CommercialFilters } from '@/features/commercial/commercial-filters';
import { breadcrumbJsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';
import { plural } from '@/lib/utils/format';
import { getCommercialFacets, searchCommercialUnits } from '@/server/queries/commercial';
import type { CommercialPurpose } from '@/types';

export const revalidate = 1800;

const PURPOSES: CommercialPurpose[] = ['RETAIL', 'OFFICE', 'RESTAURANT', 'SERVICE', 'SHOWROOM'];

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export const metadata: Metadata = buildMetadata({
  title: 'Комерційна нерухомість ORIEL',
  description:
    'Приміщення на перших поверхах комплексів ORIEL: торгівля, офіси, ресторани, послуги та шоуруми. Окремі входи, вітрини, вентиляція, потужність.',
  path: '/commercial',
});

function list(value: string | string[] | undefined): string[] {
  if (value === undefined) return [];
  const raw = Array.isArray(value) ? value.join(',') : value;
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export default async function CommercialPage({ searchParams }: PageProps) {
  const raw = await searchParams;

  const filters = {
    project: list(raw.project).map((value) => value.toLowerCase()),
    purpose: list(raw.purpose)
      .map((value) => value.toUpperCase())
      .filter((value): value is CommercialPurpose => PURPOSES.includes(value as CommercialPurpose)),
  };

  const [units, facets] = await Promise.all([
    searchCommercialUnits(filters),
    getCommercialFacets(),
  ]);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Головна', path: '/' },
          { name: 'Комерційна нерухомість', path: '/commercial' },
        ])}
      />

      <Container size="wide" className="pt-[calc(var(--header-h)+2rem)] pb-12">
        <Breadcrumbs
          className="mb-8"
          items={[{ label: 'Головна', href: '/' }, { label: 'Комерційна нерухомість' }]}
        />

        <SectionHeading
          eyebrow="Комерція"
          level="h1"
          title="Приміщення на перших поверхах"
          description="Окремі входи, вітрини на пішохідні маршрути, підготовлена вентиляція та потужність. Житлові входи повністю відокремлені від комерційних."
          className="mb-12"
        />

        <CommercialFilters facets={facets} />

        <p className="mt-8 text-[0.9375rem] text-[var(--text-secondary)]">
          <span className="tabular font-medium text-[var(--text-primary)]">{units.length}</span>{' '}
          {plural(units.length, ['приміщення', 'приміщення', 'приміщень'])}
        </p>

        {units.length === 0 ? (
          <EmptyState
            className="mt-10"
            title="За такими параметрами приміщень немає"
            description="Спробуйте зняти фільтр за призначенням — приміщення часто підходять під кілька форматів."
            action={<ButtonLink href="/commercial">Скинути фільтри</ButtonLink>}
            secondaryAction={
              <ButtonLink href="/contacts" variant="ghost">
                Залишити запит
              </ButtonLink>
            }
          />
        ) : (
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {units.map((unit) => (
              <li key={unit.id}>
                <CommercialCard unit={unit} />
              </li>
            ))}
          </ul>
        )}
      </Container>
    </>
  );
}
