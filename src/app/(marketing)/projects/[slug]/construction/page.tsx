import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { JsonLd } from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { EmptyState } from '@/components/ui/empty-state';
import { SectionHeading } from '@/components/ui/section-heading';
import { ConstructionTimeline } from '@/features/construction/construction-timeline';
import { breadcrumbJsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';
import { getConstructionPeriods, getConstructionUpdates } from '@/server/queries/construction';
import { getProjectBySlug, getProjectSlugs } from '@/server/queries/projects';

export const revalidate = 1800;

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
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
      path: `/projects/${slug}/construction`,
      noindex: true,
    });
  }

  return buildMetadata({
    title: `Хід будівництва ЖК ${project.name}`,
    description: `Фотозвіти та відсоток готовності за етапами робіт у ЖК ${project.name}. Оновлюється щомісяця по кожному корпусу.`,
    path: `/projects/${project.slug}/construction`,
    image: project.ogImage,
  });
}

function numberParam(value: string | string[] | undefined): number | null {
  const raw = Array.isArray(value) ? value[0] : value;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export default async function ConstructionPage({ params, searchParams }: PageProps) {
  const [{ slug }, raw] = await Promise.all([params, searchParams]);
  const project = await getProjectBySlug(slug);

  if (!project) notFound();

  const [allUpdates, periods] = await Promise.all([
    getConstructionUpdates(project.id),
    getConstructionPeriods(project.id),
  ]);

  const activeYear = numberParam(raw.year);
  const activeMonth = activeYear ? numberParam(raw.month) : null;

  const updates = allUpdates.filter((update) => {
    if (activeYear && update.year !== activeYear) return false;
    if (activeMonth && update.month !== activeMonth) return false;
    return true;
  });

  const basePath = `/projects/${project.slug}/construction`;

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Головна', path: '/' },
          { name: 'Житлові комплекси', path: '/projects' },
          { name: project.name, path: `/projects/${project.slug}` },
          { name: 'Хід будівництва', path: basePath },
        ])}
      />

      <Container size="wide" className="pt-[calc(var(--header-h)+2rem)] pb-12">
        <Breadcrumbs
          className="mb-8"
          items={[
            { label: 'Головна', href: '/' },
            { label: 'Житлові комплекси', href: '/projects' },
            { label: project.name, href: `/projects/${project.slug}` },
            { label: 'Хід будівництва' },
          ]}
        />

        <SectionHeading
          eyebrow={`ЖК ${project.name}`}
          level="h1"
          title="Хід будівництва"
          description="Фотозвіт, відсоток готовності за етапами робіт і коментар технічного нагляду. Оновлюємо щомісяця, без прикрас."
          action={
            <ButtonLink href={`/projects/${project.slug}`} variant="secondary">
              До комплексу
            </ButtonLink>
          }
          className="mb-10"
        />

        {allUpdates.length === 0 ? (
          <EmptyState
            title="Звітів поки немає"
            description="Перший фотозвіт з’явиться після старту робіт на майданчику. Тим часом можна переглянути генплан і планування."
            action={<ButtonLink href={`/projects/${project.slug}`}>До комплексу</ButtonLink>}
            secondaryAction={
              <ButtonLink href={`/projects/${project.slug}/apartments`} variant="ghost">
                Обрати квартиру
              </ButtonLink>
            }
          />
        ) : updates.length === 0 ? (
          <EmptyState
            title="За цей період звітів немає"
            description="Оберіть інший місяць або перегляньте всі звіти комплексу."
            action={<ButtonLink href={basePath}>Показати всі періоди</ButtonLink>}
          />
        ) : (
          <ConstructionTimeline
            updates={updates}
            periods={periods}
            basePath={basePath}
            activeYear={activeYear}
            activeMonth={activeMonth}
          />
        )}
      </Container>
    </>
  );
}
