import type { Metadata } from 'next';

import { JsonLd } from '@/components/seo/json-ld';
import { ProjectCard } from '@/components/projects/project-card';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { Container } from '@/components/ui/container';
import { EmptyState } from '@/components/ui/empty-state';
import { ButtonLink } from '@/components/ui/button';
import { SectionHeading } from '@/components/ui/section-heading';
import { breadcrumbJsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';
import { getProjects } from '@/server/queries/projects';

export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: 'Житлові комплекси ORIEL',
  description:
    'Чотири квартали бізнес- та преміумкласу: VERDE, SOLEA, CORTE і RIVA. Планування, ціни, хід будівництва та документи по кожному комплексу.',
  path: '/projects',
});

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Головна', path: '/' },
          { name: 'Житлові комплекси', path: '/projects' },
        ])}
      />

      <Container size="wide" className="pt-[calc(var(--header-h)+2rem)] pb-10 lg:pb-14">
        <Breadcrumbs
          items={[{ label: 'Головна', href: '/' }, { label: 'Житлові комплекси' }]}
          className="mb-10"
        />

        <SectionHeading
          eyebrow={`${projects.length} комплекси в роботі`}
          level="h1"
          title="Чотири квартали. Чотири різні сценарії життя"
          description="Парк, південний схил, історична забудова і вода. Кожен проєкт вибудуваний навколо свого контексту, а не за єдиним шаблоном."
        />

        {projects.length === 0 ? (
          <EmptyState
            className="mt-11"
            title="Комплексів поки немає"
            description="Ми готуємо анонс нових проєктів. Залиште контакти — повідомимо першими."
            action={<ButtonLink href="/contacts">Залишити заявку</ButtonLink>}
          />
        ) : (
          <div className="mt-9 flex flex-col gap-6 lg:mt-12 lg:gap-10">
            {projects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                variant={index % 3 === 0 ? 'feature' : 'horizontal'}
                priority={index === 0}
              />
            ))}
          </div>
        )}
      </Container>
    </>
  );
}
