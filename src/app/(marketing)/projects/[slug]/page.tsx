import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { LazyMap, type MapMarker } from '@/components/maps';
import {
  ProjectConcept,
  ProjectCta,
  ProjectFaq,
  ProjectGalleryPreview,
  ProjectHero,
  ProjectHighlights,
  ProjectInfrastructure,
  ProjectSectionLinks,
  ProjectStandards,
} from '@/components/projects/project-sections';
import { JsonLd } from '@/components/seo/json-ld';
import { Container } from '@/components/ui/container';
import { SectionHeading } from '@/components/ui/section-heading';
import { getProjectContent } from '@/data/projects-content';
import { Masterplan } from '@/features/masterplan/masterplan';
import { apartmentComplexJsonLd, breadcrumbJsonLd, faqJsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';
import { getProjectBuildings } from '@/server/queries/buildings';
import {
  getProjectBySlug,
  getProjectGallery,
  getProjectInfrastructure,
  getProjectSlugs,
} from '@/server/queries/projects';

export const revalidate = 3600;

type PageProps = { params: Promise<{ slug: string }> };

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
      path: `/projects/${slug}`,
      noindex: true,
    });
  }

  return buildMetadata({
    title: project.seoTitle ?? `ЖК ${project.name} — ${project.tagline}`,
    description: project.seoDescription ?? project.description,
    path: `/projects/${project.slug}`,
    image: project.ogImage,
  });
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) notFound();

  const [buildings, gallery, infrastructure] = await Promise.all([
    getProjectBuildings(project.id),
    getProjectGallery(project.id),
    getProjectInfrastructure(project.id),
  ]);

  // Ландшафтні зони генплану — авторський контент, у БД не зберігаються
  const content = getProjectContent(project.slug);

  const markers: MapMarker[] = [
    {
      id: project.slug,
      latitude: project.latitude,
      longitude: project.longitude,
      label: project.name,
      sublabel: project.district,
      kind: 'project',
    },
    ...infrastructure.map((point) => ({
      id: point.id,
      latitude: point.latitude,
      longitude: point.longitude,
      label: point.name,
      sublabel: `${point.walkMinutes} хв пішки`,
      kind: 'poi' as const,
    })),
  ];

  return (
    <>
      <JsonLd
        data={[
          apartmentComplexJsonLd(project),
          breadcrumbJsonLd([
            { name: 'Головна', path: '/' },
            { name: 'Житлові комплекси', path: '/projects' },
            { name: project.name, path: `/projects/${project.slug}` },
          ]),
          ...(project.faqs.length > 0 ? [faqJsonLd(project.faqs)] : []),
        ]}
      />

      <ProjectHero project={project} />

      <ProjectConcept project={project} />

      <ProjectHighlights project={project} />

      <section id="masterplan" className="section-y scroll-mt-16 bg-[var(--bg-base)]">
        <Container size="wide">
          <SectionHeading
            eyebrow="Генплан"
            title="Оберіть будинок на схемі"
            description="Наведіть на корпус, щоб побачити поверховість, термін здачі та кількість вільних квартир. Продані повністю позначені сірим."
          />

          <div className="mt-9 lg:mt-12">
            <Masterplan
              projectSlug={project.slug}
              projectName={project.name}
              image={project.masterplanImage}
              viewBox={project.masterplanViewBox}
              buildings={buildings}
              features={content.masterplanFeatures.map((feature) => ({
                kind: feature.kind,
                label: feature.label,
                labelX: feature.labelX,
                labelY: feature.labelY,
              }))}
            />
          </div>
        </Container>
      </section>

      <ProjectStandards images={gallery} />

      <ProjectInfrastructure
        project={project}
        points={infrastructure}
        map={<LazyMap markers={markers} zoom={14} source={`project:${project.slug}`} />}
      />

      <ProjectGalleryPreview project={project} images={gallery} />

      <ProjectSectionLinks project={project} />

      <ProjectFaq project={project} />

      <ProjectCta project={project} />
    </>
  );
}
