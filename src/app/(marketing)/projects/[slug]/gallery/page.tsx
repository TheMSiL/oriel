import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { Gallery } from '@/components/gallery/gallery';
import { JsonLd } from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { EmptyState } from '@/components/ui/empty-state';
import { SectionHeading } from '@/components/ui/section-heading';
import { breadcrumbJsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';
import { getProjectBySlug, getProjectGallery, getProjectSlugs } from '@/server/queries/projects';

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
      title: 'Галерею не знайдено',
      description: 'Сторінку не знайдено.',
      path: `/projects/${slug}/gallery`,
      noindex: true,
    });
  }

  return buildMetadata({
    title: `Галерея ЖК ${project.name}`,
    description: `Візуалізації ЖК ${project.name}: екстер’єр, територія, лобі, квартири, види та вечірнє освітлення.`,
    path: `/projects/${project.slug}/gallery`,
    image: project.ogImage,
  });
}

export default async function ProjectGalleryPage({ params }: PageProps) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) notFound();

  const images = await getProjectGallery(project.id);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Головна', path: '/' },
          { name: 'Житлові комплекси', path: '/projects' },
          { name: project.name, path: `/projects/${project.slug}` },
          { name: 'Галерея', path: `/projects/${project.slug}/gallery` },
        ])}
      />

      <Container size="wide" className="pt-[calc(var(--header-h)+2rem)] pb-10 lg:pb-14">
        <Breadcrumbs
          className="mb-10"
          items={[
            { label: 'Головна', href: '/' },
            { label: 'Житлові комплекси', href: '/projects' },
            { label: project.name, href: `/projects/${project.slug}` },
            { label: 'Галерея' },
          ]}
        />

        <SectionHeading
          eyebrow={`ЖК ${project.name}`}
          level="h1"
          title="Галерея"
          description={project.tagline}
          action={
            <ButtonLink href={`/projects/${project.slug}`} variant="secondary">
              До комплексу
            </ButtonLink>
          }
        />

        <div className="mt-9 lg:mt-12">
          {images.length === 0 ? (
            <EmptyState
              title="Зображень поки немає"
              description="Візуалізації комплексу готуються. Тим часом можна переглянути генплан і планування квартир."
              action={<ButtonLink href={`/projects/${project.slug}`}>До комплексу</ButtonLink>}
              secondaryAction={
                <ButtonLink href="/apartments" variant="ghost">
                  Каталог квартир
                </ButtonLink>
              }
            />
          ) : (
            <Gallery images={images} projectName={project.name} />
          )}
        </div>
      </Container>
    </>
  );
}
