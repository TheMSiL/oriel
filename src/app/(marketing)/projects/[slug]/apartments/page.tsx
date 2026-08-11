import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { JsonLd } from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { EmptyState } from '@/components/ui/empty-state';
import { Pagination } from '@/components/ui/pagination';
import { SectionHeading } from '@/components/ui/section-heading';
import { CompareBar } from '@/features/apartment-comparison/compare-bar';
import { ApartmentCatalog } from '@/features/apartment-search/catalog';
import { BuildingFacade } from '@/features/apartment-selector/building-facade';
import { BuildingSwitcher } from '@/features/apartment-selector/building-switcher';
import { MobilePicker } from '@/features/apartment-selector/mobile-picker';
import { SelectorSteps } from '@/features/apartment-selector/selector-steps';
import { FloorApartments } from '@/features/floor-plan/floor-apartments';
import {
  parseApartmentSearchParams,
  serializeApartmentSearchParams,
  type RawSearchParams,
} from '@/lib/search/apartment-params';
import { breadcrumbJsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';
import { getApartmentFacets, searchApartments } from '@/server/queries/apartments';
import {
  getBuildingSections,
  getFloorPlan,
  getProjectBuildings,
  getSectionFloors,
} from '@/server/queries/buildings';
import { getProjectBySlug, getProjectSlugs } from '@/server/queries/projects';

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RawSearchParams>;
};

export async function generateStaticParams() {
  const slugs = await getProjectSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    return buildMetadata({
      title: 'Комплекс не знайдено',
      description: 'Сторінку не знайдено.',
      path: `/projects/${slug}/apartments`,
      noindex: true,
    });
  }

  return buildMetadata({
    title: `Вибір квартири в ЖК ${project.name}`,
    description: `Оберіть будинок, секцію й поверх у ЖК ${project.name} на фасаді та плані поверху. ${project.availableCount} вільних квартир, актуальні ціни та статуси.`,
    path: `/projects/${project.slug}/apartments`,
    image: project.ogImage,
  });
}

function first(value: string | string[] | undefined): string | null {
  if (value === undefined) return null;
  const raw = Array.isArray(value) ? value[0] : value;
  return raw ? raw.trim() : null;
}

export default async function ProjectApartmentsPage({ params, searchParams }: PageProps) {
  const [{ slug }, raw] = await Promise.all([params, searchParams]);
  const project = await getProjectBySlug(slug);

  if (!project) notFound();

  const buildings = await getProjectBuildings(project.id);

  const buildingCode = first(raw.building)?.toUpperCase() ?? null;
  const activeBuilding = buildings.find((item) => item.code === buildingCode) ?? null;

  const sections = activeBuilding ? await getBuildingSections(activeBuilding.id) : [];

  const sectionCode = first(raw.section)?.toUpperCase() ?? null;
  const activeSection = sections.find((item) => item.code === sectionCode) ?? null;

  const floors = activeSection ? await getSectionFloors(activeSection.id) : [];

  const floorNumberRaw = Number(first(raw.floor));
  const activeFloorSummary = Number.isFinite(floorNumberRaw)
    ? (floors.find((item) => item.number === floorNumberRaw) ?? null)
    : null;

  const floorPlan = activeFloorSummary ? await getFloorPlan(activeFloorSummary.id) : null;

  // Каталог показуємо, поки поверх не обрано — далі його заміщує план поверху
  const parsed = parseApartmentSearchParams(raw);
  const scoped = {
    ...parsed,
    project: [project.slug],
    building: activeBuilding ? [activeBuilding.code] : [],
  };

  const [result, facets] = floorPlan
    ? [null, await getApartmentFacets()]
    : await Promise.all([searchApartments(scoped), getApartmentFacets()]);

  const basePath = `/projects/${project.slug}/apartments`;
  const hrefForPage = (page: number) => {
    const query = serializeApartmentSearchParams({ ...parsed, project: [], page });
    return query ? `${basePath}?${query}` : basePath;
  };

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Головна', path: '/' },
          { name: 'Житлові комплекси', path: '/projects' },
          { name: project.name, path: `/projects/${project.slug}` },
          { name: 'Квартири', path: basePath },
        ])}
      />

      <Container size="wide" className="pt-[calc(var(--header-h)+2rem)] pb-12">
        <Breadcrumbs
          className="mb-8"
          items={[
            { label: 'Головна', href: '/' },
            { label: 'Житлові комплекси', href: '/projects' },
            { label: project.name, href: `/projects/${project.slug}` },
            { label: 'Квартири' },
          ]}
        />

        <SectionHeading
          eyebrow={`ЖК ${project.name}`}
          level="h1"
          title="Оберіть квартиру"
          description="Будинок → секція → поверх → квартира. Кожен крок зберігається в адресі сторінки, тож посиланням на конкретний поверх можна поділитися."
          className="mb-10"
        />

        <SelectorSteps
          building={activeBuilding}
          section={activeSection}
          floorNumber={activeFloorSummary?.number ?? null}
          className="mb-10"
        />

        {/* Desktop: фасад із секціями та поверхами */}
        <div className="hidden lg:block">
          {activeBuilding ? (
            <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
              <BuildingFacade
                building={activeBuilding}
                sections={sections}
                floors={floors}
                activeSectionCode={activeSection?.code ?? null}
                activeFloorNumber={activeFloorSummary?.number ?? null}
              />

              <div className="flex flex-col gap-6">
                {!activeSection ? (
                  <SelectorHint
                    title="Оберіть секцію"
                    text="Натисніть на колону фасаду — і на ній підсвітяться поверхи з вільними квартирами."
                  />
                ) : null}

                {activeSection && !activeFloorSummary ? (
                  <SelectorHint
                    title="Оберіть поверх"
                    text="Зелені смуги — є вільні квартири, бурштинові — лише заброньовані, заштриховані — продано."
                  />
                ) : null}

                {floorPlan ? (
                  <div className="flex flex-col gap-4">
                    <h2 className="type-h3">{floorPlan.number} поверх</h2>
                    <p className="text-[0.9375rem] text-[var(--text-secondary)]">
                      {floorPlan.availableCount} з {floorPlan.apartmentsCount} квартир вільні.
                      Наведіть на квартиру на плані або оберіть її зі списку нижче.
                    </p>
                  </div>
                ) : null}
              </div>
            </div>
          ) : (
            <BuildingSwitcher buildings={buildings} />
          )}
        </div>

        {/* Mobile: послідовний picker замість фасаду */}
        <MobilePicker
          buildings={buildings}
          sections={sections}
          floors={floors}
          activeBuildingCode={activeBuilding?.code ?? null}
          activeSectionCode={activeSection?.code ?? null}
          activeFloorNumber={activeFloorSummary?.number ?? null}
        />

        {floorPlan ? (
          <section className="mt-9" aria-label={`Квартири на ${floorPlan.number} поверсі`}>
            {floorPlan.apartments.length === 0 ? (
              <EmptyState
                title="На цьому поверсі немає квартир"
                description="Спробуйте обрати інший поверх або повернутись до каталогу комплексу."
                action={<ButtonLink href={basePath}>До вибору поверху</ButtonLink>}
              />
            ) : floorPlan.availableCount === 0 ? (
              <div className="flex flex-col gap-8">
                <div className="border-l-2 border-[var(--status-sold)] bg-[var(--bg-alt)] px-6 py-5">
                  <p className="text-[1.0625rem] font-medium">Усі квартири поверху продані</p>
                  <p className="mt-1 text-[0.9375rem] text-[var(--text-secondary)]">
                    Плани залишаються доступними для порівняння. Оберіть інший поверх — на фасаді
                    вільні позначені зеленим.
                  </p>
                </div>
                <FloorApartments floor={floorPlan} />
              </div>
            ) : (
              <FloorApartments floor={floorPlan} />
            )}
          </section>
        ) : result ? (
          <div className="mt-9">
            <ApartmentCatalog
              apartments={result.items}
              total={result.total}
              facets={{
                ...facets,
                projects: facets.projects.filter((item) => item.slug === project.slug),
              }}
              pagination={
                <Pagination
                  page={result.page}
                  pageCount={result.pageCount}
                  hrefForPage={hrefForPage}
                  className="pt-4"
                />
              }
            />
          </div>
        ) : null}
      </Container>

      <CompareBar />
    </>
  );
}

function SelectorHint({ title, text }: { title: string; text: string }) {
  return (
    <div className="border border-dashed border-[var(--border-strong)] bg-[var(--bg-elevated)] px-6 py-8">
      <p className="text-[1.0625rem] font-medium">{title}</p>
      <p className="measure mt-2 text-[0.9375rem] text-[var(--text-secondary)]">{text}</p>
    </div>
  );
}
