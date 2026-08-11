import type { Metadata } from 'next';

import { HomeHero } from '@/components/home/hero';
import {
  AdvantagesSection,
  ArchitectureSection,
  ConstructionSection,
  CtaSection,
  InfrastructureSection,
  NewsSection,
  NumbersSection,
  PhilosophySection,
  ProjectsSection,
  PurchaseSection,
} from '@/components/home/sections';
import { LazyMap, type MapMarker } from '@/components/maps';
import { SITE } from '@/data/site';
import { getLatestConstructionUpdates } from '@/server/queries/construction';
import { getLatestNews } from '@/server/queries/news';
import { getDeveloperStats, getProjects, getProjectsGeo } from '@/server/queries/projects';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: `${SITE.name} — ${SITE.tagline}`,
  description: SITE.description,
  alternates: { canonical: '/' },
};

export default async function HomePage() {
  const [projects, stats, news, construction, geo] = await Promise.all([
    getProjects(),
    getDeveloperStats(),
    getLatestNews(3),
    getLatestConstructionUpdates(3),
    getProjectsGeo(),
  ]);

  const hero = projects[0];

  const markers: MapMarker[] = geo.map((project) => ({
    id: project.slug,
    latitude: project.latitude,
    longitude: project.longitude,
    label: project.name,
    sublabel: project.district,
    href: `/projects/${project.slug}`,
    kind: 'project',
  }));

  return (
    <>
      <HomeHero
        image={hero?.heroImage ?? '/images/og-default.svg'}
        imageAlt={
          hero
            ? `Житловий комплекс ${hero.name} — ${hero.tagline}`
            : 'Архітектура житлових комплексів ORIEL'
        }
        projectsCount={stats.projectsCount}
        availableCount={stats.apartmentsAvailable}
        priceFromMinor={stats.priceFrom}
      />

      <PhilosophySection />

      <ProjectsSection projects={projects} />

      <AdvantagesSection />

      <InfrastructureSection projects={projects}>
        <LazyMap markers={markers} zoom={11} source="home" />
      </InfrastructureSection>

      <ArchitectureSection projects={projects} />

      <NumbersSection stats={stats} />

      <ConstructionSection entries={construction} />

      <PurchaseSection />

      <NewsSection articles={news} />

      <CtaSection availableCount={stats.apartmentsAvailable} priceFromMinor={stats.priceFrom} />
    </>
  );
}
