import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight, Compass, Download } from 'lucide-react';

import { ApartmentCard } from '@/components/apartments/apartment-card';
import { ApartmentPlanViewer, type PlanTab } from '@/components/apartments/apartment-plan-viewer';
import { LeadFormDialog } from '@/components/forms/lead-form-dialog';
import { JsonLd } from '@/components/seo/json-ld';
import { ApartmentStatusBadge } from '@/components/ui/apartment-status';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { SectionHeading } from '@/components/ui/section-heading';
import { CompareBar } from '@/features/apartment-comparison/compare-bar';
import { CompareToggle } from '@/features/apartment-comparison/compare-toggle';
import { FloorPosition } from '@/features/floor-plan/floor-position';
import { FinanceCalculator } from '@/features/payment-plan/finance-calculator';
import { breadcrumbJsonLd, residenceJsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';
import {
  getApartmentByPublicId,
  getApartmentPublicIds,
  getSimilarApartments,
} from '@/server/queries/apartments';
import {
  formatArea,
  formatPrice,
  formatPricePerSquareMeter,
  formatQuarter,
  formatRooms,
} from '@/lib/utils/format';
import { VIEW_LABEL } from '@/lib/search/apartment-params';

export const revalidate = 300;

type PageProps = { params: Promise<{ id: string }> };

/** Прегенеруємо перші сторінки каталогу, решта — на першому запиті. */
export async function generateStaticParams() {
  const ids = await getApartmentPublicIds(24);
  return ids.map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const apartment = await getApartmentByPublicId(id);

  if (!apartment) {
    return buildMetadata({
      title: 'Квартиру не знайдено',
      description: 'Сторінку не знайдено.',
      path: `/apartments/${id}`,
      noindex: true,
    });
  }

  const title = `${formatRooms(apartment.rooms)} квартира ${formatArea(apartment.area)}, ЖК ${apartment.projectName}`;

  return buildMetadata({
    title,
    description: `${title}. ${apartment.floorNumber} поверх, ${formatPrice(apartment.priceMinor)}. ${
      apartment.status === 'SOLD'
        ? 'Квартира продана — підберемо схожу.'
        : 'Планування, ціна та умови придбання.'
    }`,
    path: `/apartments/${apartment.publicId}`,
    image: apartment.planImage,
  });
}

export default async function ApartmentPage({ params }: PageProps) {
  const { id } = await params;
  const apartment = await getApartmentByPublicId(id);

  if (!apartment) notFound();

  const similar = await getSimilarApartments(apartment, 3);
  const isSold = apartment.status === 'SOLD';

  const planTabs: PlanTab[] = [
    {
      id: 'schematic',
      label: 'Планування',
      url: apartment.planImage,
      alt: `Планування квартири №${apartment.number}`,
    },
    ...(apartment.furnishedPlanImage
      ? [
          {
            id: 'furnished',
            label: 'З меблями',
            url: apartment.furnishedPlanImage,
            alt: `Мебльоване планування квартири №${apartment.number}`,
          },
        ]
      : []),
    ...(apartment.visual3dImage
      ? [
          {
            id: 'visual',
            label: 'Візуалізація',
            url: apartment.visual3dImage,
            alt: `Візуалізація інтер'єру квартири №${apartment.number}`,
          },
        ]
      : []),
  ];

  const specs: { label: string; value: string }[] = [
    { label: 'Номер квартири', value: `№ ${apartment.number}` },
    { label: 'Житловий комплекс', value: apartment.projectName },
    { label: 'Будинок', value: apartment.buildingName },
    { label: 'Секція', value: apartment.sectionName },
    { label: 'Поверх', value: `${apartment.floorNumber} з ${apartment.floorsTotal}` },
    { label: 'Кімнатність', value: formatRooms(apartment.rooms) },
    { label: 'Загальна площа', value: formatArea(apartment.area) },
    ...(apartment.livingArea
      ? [{ label: 'Житлова площа', value: formatArea(apartment.livingArea) }]
      : []),
    ...(apartment.kitchenArea
      ? [{ label: 'Кухня', value: formatArea(apartment.kitchenArea) }]
      : []),
    ...(apartment.balconyArea
      ? [{ label: 'Балкон', value: formatArea(apartment.balconyArea) }]
      : []),
    ...(apartment.terraceArea
      ? [{ label: 'Тераса', value: formatArea(apartment.terraceArea) }]
      : []),
    { label: 'Висота стелі', value: `${apartment.ceilingHeight} м` },
    ...(apartment.view
      ? [{ label: 'Вид з вікон', value: VIEW_LABEL[apartment.view] ?? apartment.view }]
      : []),
    ...(apartment.orientation ? [{ label: 'Орієнтація', value: apartment.orientation }] : []),
    { label: 'Дворівнева', value: apartment.isDuplex ? 'Так' : 'Ні' },
    {
      label: 'Введення в експлуатацію',
      value: formatQuarter(apartment.completionQuarter, apartment.completionYear),
    },
  ];

  return (
    <>
      <JsonLd
        data={[
          residenceJsonLd(apartment),
          breadcrumbJsonLd([
            { name: 'Головна', path: '/' },
            { name: 'Квартири', path: '/apartments' },
            { name: `ЖК ${apartment.projectName}`, path: `/projects/${apartment.projectSlug}` },
            { name: `№ ${apartment.number}`, path: `/apartments/${apartment.publicId}` },
          ]),
        ]}
      />

      <Container size="wide" className="pt-[calc(var(--header-h)+1.75rem)] pb-12">
        <Breadcrumbs
          className="mb-8"
          items={[
            { label: 'Головна', href: '/' },
            { label: 'Квартири', href: '/apartments' },
            { label: apartment.projectName, href: `/projects/${apartment.projectSlug}` },
            { label: `№ ${apartment.number}` },
          ]}
        />

        {isSold ? (
          <div
            role="status"
            className="mb-10 flex flex-col gap-2 border-l-2 border-[var(--status-sold)] bg-[var(--bg-alt)] px-6 py-5"
          >
            <p className="text-[1.0625rem] font-medium">Ця квартира вже продана</p>
            <p className="text-[0.9375rem] text-[var(--text-secondary)]">
              Сторінка залишається доступною для історії. Нижче — схожі планування, які зараз у
              продажу.
            </p>
          </div>
        ) : null}

        <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-11">
          <div className="flex flex-col gap-10">
            <ApartmentPlanViewer tabs={planTabs} />

            <section className="flex flex-col gap-5">
              <h2 className="type-h3">Розташування на поверсі</h2>
              <FloorPosition
                planImage={apartment.floorPlanImage}
                viewBox={apartment.floorPlanViewBox}
                apartments={apartment.neighboursOnFloor}
                activePublicId={apartment.publicId}
                interactive
                className="border border-[var(--border-subtle)]"
              />
              <p className="text-[0.8125rem] text-[var(--text-muted)]">
                Сусідні квартири на поверсі клікабельні. Заштриховані — продані.
              </p>
            </section>
          </div>

          <div className="flex flex-col gap-10">
            <header className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center gap-3">
                <ApartmentStatusBadge status={apartment.status} size="md" />
                <span className="text-[0.8125rem] text-[var(--text-muted)]">
                  {apartment.projectDistrict}
                </span>
              </div>

              <h1 className="type-display">
                {formatRooms(apartment.rooms)} квартира {formatArea(apartment.area)}
              </h1>

              <p className="text-[var(--text-secondary)]">
                ЖК {apartment.projectName}, {apartment.buildingName}, {apartment.sectionName},{' '}
                {apartment.floorNumber} поверх
              </p>
            </header>

            <div className="flex flex-col gap-1 border-y border-[var(--border-subtle)] py-6">
              <span className="font-display tabular text-[clamp(2rem,4vw,2.75rem)] leading-none">
                {formatPrice(apartment.priceMinor)}
              </span>
              <span className="tabular text-[0.875rem] text-[var(--text-muted)]">
                {formatPricePerSquareMeter(apartment.pricePerSquareMeterMinor)}
              </span>
            </div>

            {!isSold ? (
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap gap-3">
                  <LeadFormDialog
                    trigger="Записатись на перегляд"
                    title="Запис на перегляд"
                    description={`${formatRooms(apartment.rooms)} квартира ${formatArea(apartment.area)}, ЖК ${apartment.projectName}, № ${apartment.number}`}
                    type="VIEWING"
                    source="apartment-page"
                    apartmentPublicId={apartment.publicId}
                    projectSlug={apartment.projectSlug}
                    className="flex-1"
                  />
                  <CompareToggle apartment={apartment} />
                </div>
                <div className="flex flex-wrap gap-3">
                  <LeadFormDialog
                    trigger="Отримати консультацію"
                    title="Консультація"
                    description="Відповімо на питання щодо планування, умов придбання та строків."
                    type="CONSULTATION"
                    source="apartment-page"
                    apartmentPublicId={apartment.publicId}
                    projectSlug={apartment.projectSlug}
                    variant="secondary"
                    size="md"
                    className="flex-1"
                  />
                  <ButtonLink
                    href={`/api/files/apartment/${apartment.publicId}`}
                    variant="secondary"
                    data-analytics="apartment_pdf_download"
                  >
                    <Download className="size-4" aria-hidden />
                    PDF
                  </ButtonLink>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-3">
                <ButtonLink href="/apartments" size="lg" className="flex-1">
                  Підібрати схожу
                </ButtonLink>
                <LeadFormDialog
                  trigger="Консультація"
                  title="Підберемо схоже планування"
                  description="Розкажіть, що для вас важливо, — запропонуємо варіанти з поточного фонду."
                  type="CONSULTATION"
                  source="apartment-sold"
                  projectSlug={apartment.projectSlug}
                  variant="secondary"
                />
              </div>
            )}

            <section className="flex flex-col gap-4">
              <h2 className="type-h3">Характеристики</h2>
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
            </section>

            {apartment.features.length > 0 ? (
              <section className="flex flex-col gap-4">
                <h2 className="type-h3">У квартирі</h2>
                <ul className="flex flex-wrap gap-2">
                  {apartment.features.map((feature) => (
                    <li
                      key={feature.id}
                      className="inline-flex items-center gap-2 rounded-[var(--radius-full)] bg-[var(--bg-alt)] px-4 py-2 text-[0.875rem]"
                    >
                      <Compass className="size-3.5 text-[var(--accent)]" aria-hidden />
                      {feature.label}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {!isSold ? (
              <FinanceCalculator
                apartmentPublicId={apartment.publicId}
                priceMinor={apartment.priceMinor}
              />
            ) : null}

            <Link
              href={`/projects/${apartment.projectSlug}`}
              className="group inline-flex items-center gap-2 text-[0.9375rem] text-[var(--accent)]"
            >
              Про житловий комплекс {apartment.projectName}
              <ArrowUpRight
                aria-hidden
                className="size-4 transition-transform duration-[var(--dur-base)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </div>
        </div>

        {similar.length > 0 ? (
          <section className="mt-10 lg:mt-13">
            <SectionHeading
              eyebrow={isSold ? 'Замість цієї' : 'Схожі квартири'}
              title={isSold ? 'Ці планування зараз у продажу' : 'Схожі планування'}
              level="h3"
            />
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((item) => (
                <li key={item.id}>
                  <ApartmentCard
                    apartment={item}
                    action={<CompareToggle apartment={item} variant="icon" />}
                  />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </Container>

      <CompareBar />
    </>
  );
}
