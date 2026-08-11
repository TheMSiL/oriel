import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';

import {
  COMMERCIAL_PURPOSE_LABEL,
  COMMERCIAL_STATUS_LABEL,
  CommercialCard,
} from '@/components/commercial/commercial-card';
import { JsonLd } from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { SectionHeading } from '@/components/ui/section-heading';
import { absoluteUrl, buildMetadata } from '@/lib/seo/metadata';
import { breadcrumbJsonLd } from '@/lib/seo/json-ld';
import { formatArea, formatPrice, formatPricePerSquareMeter } from '@/lib/utils/format';
import {
  getCommercialPublicIds,
  getCommercialUnit,
  getSimilarCommercialUnits,
} from '@/server/queries/commercial';

export const revalidate = 1800;

type PageProps = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  const ids = await getCommercialPublicIds();
  return ids.map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const unit = await getCommercialUnit(id);

  if (!unit) {
    return buildMetadata({
      title: 'Приміщення не знайдено',
      description: 'Сторінку не знайдено.',
      path: `/commercial/${id}`,
      noindex: true,
    });
  }

  const title = `${COMMERCIAL_PURPOSE_LABEL[unit.purpose]} ${formatArea(unit.area)}, ЖК ${unit.projectName}`;

  return buildMetadata({
    title,
    description: `${title}. ${unit.description}`,
    path: `/commercial/${unit.publicId}`,
    image: unit.image,
  });
}

export default async function CommercialUnitPage({ params }: PageProps) {
  const { id } = await params;
  const unit = await getCommercialUnit(id);

  if (!unit) notFound();

  const similar = await getSimilarCommercialUnits(unit, 3);
  const isSold = unit.status === 'SOLD';

  const specs = [
    { label: 'Призначення', value: COMMERCIAL_PURPOSE_LABEL[unit.purpose] },
    { label: 'Житловий комплекс', value: unit.projectName },
    { label: 'Будинок', value: unit.buildingCode },
    { label: 'Площа', value: formatArea(unit.area) },
    { label: 'Поверх', value: String(unit.floorNumber) },
    { label: 'Висота стелі', value: `${unit.ceilingHeight} м` },
    { label: 'Потужність', value: `${unit.powerKw} кВт` },
    { label: 'Окремий вхід', value: unit.hasSeparateEntrance ? 'Так' : 'Ні' },
    { label: 'Вітрина', value: unit.hasShopWindow ? 'Так' : 'Ні' },
    { label: 'Вентиляція', value: unit.hasVentilation ? 'Підготовлена' : 'Немає' },
    { label: 'Статус', value: COMMERCIAL_STATUS_LABEL[unit.status] },
  ];

  return (
    <>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'Offer',
            name: `${COMMERCIAL_PURPOSE_LABEL[unit.purpose]} ${formatArea(unit.area)}`,
            description: unit.description,
            url: absoluteUrl(`/commercial/${unit.publicId}`),
            image: absoluteUrl(unit.image),
            price: Math.round(unit.priceMinor / 100),
            priceCurrency: 'UAH',
            availability:
              unit.status === 'AVAILABLE'
                ? 'https://schema.org/InStock'
                : unit.status === 'RESERVED'
                  ? 'https://schema.org/PreOrder'
                  : 'https://schema.org/SoldOut',
            seller: { '@id': absoluteUrl('/#organization') },
          },
          breadcrumbJsonLd([
            { name: 'Головна', path: '/' },
            { name: 'Комерційна нерухомість', path: '/commercial' },
            { name: `№ ${unit.number}`, path: `/commercial/${unit.publicId}` },
          ]),
        ]}
      />

      <Container size="wide" className="pt-[calc(var(--header-h)+1.75rem)] pb-12">
        <Breadcrumbs
          className="mb-8"
          items={[
            { label: 'Головна', href: '/' },
            { label: 'Комерційна нерухомість', href: '/commercial' },
            { label: `№ ${unit.number}` },
          ]}
        />

        {isSold ? (
          <div
            role="status"
            className="mb-10 border-l-2 border-[var(--status-sold)] bg-[var(--bg-alt)] px-6 py-5"
          >
            <p className="text-[1.0625rem] font-medium">Це приміщення вже продане</p>
            <p className="mt-1 text-[0.9375rem] text-[var(--text-secondary)]">
              Нижче — схожі приміщення того самого призначення, які зараз у продажу.
            </p>
          </div>
        ) : null}

        <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-11">
          <div className="flex flex-col gap-6">
            <div className="relative aspect-[4/3] overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
              <Image
                src={unit.image}
                alt={`Приміщення №${unit.number} у ЖК ${unit.projectName}`}
                fill
                priority
                sizes="(min-width: 1024px) 52vw, 100vw"
                className="object-cover"
              />
            </div>

            <div className="relative aspect-square overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
              <Image
                src={unit.planImage}
                alt={`План приміщення №${unit.number}`}
                fill
                sizes="(min-width: 1024px) 52vw, 100vw"
                className="object-contain p-4"
              />
            </div>
          </div>

          <div className="flex flex-col gap-8">
            <header className="flex flex-col gap-4">
              <span className="eyebrow">{COMMERCIAL_PURPOSE_LABEL[unit.purpose]}</span>
              <h1 className="type-display">
                {formatArea(unit.area)}, {unit.floorNumber} поверх
              </h1>
              <p className="text-[var(--text-secondary)]">
                ЖК {unit.projectName}, {unit.buildingCode}
              </p>
            </header>

            <div className="flex flex-col gap-1 border-y border-[var(--border-subtle)] py-6">
              <span className="font-display tabular text-[clamp(1.75rem,3.5vw,2.5rem)] leading-none">
                {formatPrice(unit.priceMinor)}
              </span>
              <span className="tabular text-[0.875rem] text-[var(--text-muted)]">
                {formatPricePerSquareMeter(unit.pricePerSquareMeterMinor)}
              </span>
            </div>

            <p className="measure text-[var(--text-secondary)]">{unit.description}</p>

            <dl className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
              {specs.map((spec) => (
                <div
                  key={spec.label}
                  className="flex items-baseline justify-between gap-4 border-b border-[var(--border-subtle)] py-3 text-[0.9375rem]"
                >
                  <dt className="text-[var(--text-muted)]">{spec.label}</dt>
                  <dd className="tabular text-right">{spec.value}</dd>
                </div>
              ))}
            </dl>

            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/contacts" size="lg" className="flex-1">
                {isSold ? 'Підібрати схоже' : 'Запитати умови'}
              </ButtonLink>
              <ButtonLink href={`/projects/${unit.projectSlug}`} variant="secondary" size="lg">
                Про комплекс
              </ButtonLink>
            </div>

            <Link
              href="/commercial"
              className="group inline-flex items-center gap-2 text-[0.9375rem] text-[var(--accent)]"
            >
              Усі комерційні приміщення
              <ArrowUpRight
                aria-hidden
                className="size-4 transition-transform duration-[var(--dur-base)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </div>
        </div>

        {similar.length > 0 ? (
          <section className="mt-11">
            <SectionHeading eyebrow="Схоже" title="Приміщення того самого формату" level="h3" />
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((item) => (
                <li key={item.id}>
                  <CommercialCard unit={item} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </Container>
    </>
  );
}
