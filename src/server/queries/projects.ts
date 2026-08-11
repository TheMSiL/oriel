import 'server-only';

import { cache } from 'react';

import { prisma } from '@/lib/db';
import { toNullableNumber, toNumber } from '@/server/queries/shared';
import type {
  InfrastructurePointDto,
  ProjectCardDto,
  ProjectDetailDto,
  ProjectImageDto,
} from '@/types';

/** Агрегати доступності та мінімальної ціни по кожному ЖК одним запитом. */
async function loadProjectStats(projectIds: string[]) {
  if (projectIds.length === 0)
    return new Map<string, { available: number; priceFrom: number | null }>();

  const rows = await prisma.apartment.groupBy({
    by: ['projectId'],
    where: { projectId: { in: projectIds }, status: 'AVAILABLE' },
    _count: { _all: true },
    _min: { priceMinor: true },
  });

  return new Map(
    rows.map((row) => [
      row.projectId,
      {
        available: row._count._all,
        priceFrom: row._min.priceMinor === null ? null : Number(row._min.priceMinor),
      },
    ]),
  );
}

type ProjectRow = {
  id: string;
  slug: string;
  name: string;
  nameUk: string;
  tagline: string;
  district: string;
  status: ProjectCardDto['status'];
  class: ProjectCardDto['class'];
  description: string;
  buildingsCount: number;
  floorsMin: number;
  floorsMax: number;
  completionYear: number;
  completionQuarter: number;
  cardImage: string;
  heroImage: string;
};

function toProjectCard(
  row: ProjectRow,
  stats: Map<string, { available: number; priceFrom: number | null }>,
): ProjectCardDto {
  const stat = stats.get(row.id);

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    nameUk: row.nameUk,
    tagline: row.tagline,
    district: row.district,
    status: row.status,
    class: row.class,
    description: row.description,
    buildingsCount: row.buildingsCount,
    floorsMin: row.floorsMin,
    floorsMax: row.floorsMax,
    completionYear: row.completionYear,
    completionQuarter: row.completionQuarter,
    priceFromMinor: stat?.priceFrom ?? null,
    availableCount: stat?.available ?? 0,
    cardImage: row.cardImage,
    heroImage: row.heroImage,
  };
}

const PROJECT_CARD_SELECT = {
  id: true,
  slug: true,
  name: true,
  nameUk: true,
  tagline: true,
  district: true,
  status: true,
  class: true,
  description: true,
  buildingsCount: true,
  floorsMin: true,
  floorsMax: true,
  completionYear: true,
  completionQuarter: true,
  cardImage: true,
  heroImage: true,
} as const;

/** Список ЖК для карток, головної та навігації. */
export const getProjects = cache(async (): Promise<ProjectCardDto[]> => {
  const rows = await prisma.project.findMany({
    where: { isPublished: true },
    orderBy: { sortOrder: 'asc' },
    select: PROJECT_CARD_SELECT,
  });

  const stats = await loadProjectStats(rows.map((row) => row.id));
  return rows.map((row) => toProjectCard(row, stats));
});

/** Мінімальний набір для випадаючого меню в шапці. */
export const getNavProjects = cache(
  async (): Promise<
    { slug: string; name: string; district: string; status: ProjectCardDto['status'] }[]
  > => {
    return prisma.project.findMany({
      where: { isPublished: true },
      orderBy: { sortOrder: 'asc' },
      select: { slug: true, name: true, district: true, status: true },
    });
  },
);

/** Координати комплексів для карти. */
export const getProjectsGeo = cache(
  async (): Promise<
    { slug: string; name: string; district: string; latitude: number; longitude: number }[]
  > => {
    return prisma.project.findMany({
      where: { isPublished: true },
      orderBy: { sortOrder: 'asc' },
      select: { slug: true, name: true, district: true, latitude: true, longitude: true },
    });
  },
);

export const getProjectSlugs = cache(async (): Promise<string[]> => {
  const rows = await prisma.project.findMany({
    where: { isPublished: true },
    select: { slug: true },
  });
  return rows.map((row) => row.slug);
});

/** Повна сторінка ЖК. */
export const getProjectBySlug = cache(async (slug: string): Promise<ProjectDetailDto | null> => {
  const row = await prisma.project.findFirst({
    where: { slug, isPublished: true },
    include: {
      highlights: { orderBy: { sortOrder: 'asc' } },
      faqs: { orderBy: { sortOrder: 'asc' } },
    },
  });

  if (!row) return null;

  const stats = await loadProjectStats([row.id]);
  const card = toProjectCard(row, stats);

  return {
    ...card,
    address: row.address,
    concept: row.concept,
    architect: row.architect,
    apartmentsTotal: row.apartmentsTotal,
    landAreaHa: toNumber(row.landAreaHa),
    greenAreaHa: toNumber(row.greenAreaHa),
    parkingPlaces: row.parkingPlaces,
    ceilingHeight: toNumber(row.ceilingHeight),
    latitude: row.latitude,
    longitude: row.longitude,
    masterplanImage: row.masterplanImage,
    masterplanViewBox: row.masterplanViewBox,
    ogImage: row.ogImage,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    highlights: row.highlights.map((highlight) => ({
      id: highlight.id,
      title: highlight.title,
      value: highlight.value,
      description: highlight.description,
      icon: highlight.icon,
    })),
    faqs: row.faqs.map((faq) => ({ id: faq.id, question: faq.question, answer: faq.answer })),
  };
});

/** Галерея ЖК. */
export const getProjectGallery = cache(async (projectId: string): Promise<ProjectImageDto[]> => {
  const rows = await prisma.projectImage.findMany({
    where: { projectId },
    orderBy: [{ category: 'asc' }, { sortOrder: 'asc' }],
  });

  return rows.map((row) => ({
    id: row.id,
    url: row.url,
    alt: row.alt,
    category: row.category,
    width: row.width,
    height: row.height,
    caption: row.caption,
  }));
});

/** Точки інфраструктури району. */
export const getProjectInfrastructure = cache(
  async (projectId: string): Promise<InfrastructurePointDto[]> => {
    const rows = await prisma.infrastructurePoint.findMany({
      where: { projectId },
      orderBy: [{ category: 'asc' }, { sortOrder: 'asc' }],
    });

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      category: row.category,
      latitude: row.latitude,
      longitude: row.longitude,
      walkMinutes: row.walkMinutes,
      driveMinutes: row.driveMinutes,
      distanceM: row.distanceM,
      description: row.description,
    }));
  },
);

/** Агреговані показники компанії для головної та /about. */
export const getDeveloperStats = cache(async () => {
  const developer = await prisma.developer.findFirst();

  const [projectsCount, apartmentsAvailable] = await Promise.all([
    prisma.project.count({ where: { isPublished: true } }),
    prisma.apartment.count({ where: { status: 'AVAILABLE' } }),
  ]);

  return {
    yearsOnMarket: developer?.yearsOnMarket ?? 0,
    completedHouses: developer?.completedHouses ?? 0,
    familiesHoused: developer?.familiesHoused ?? 0,
    squareMetres: developer?.squareMetres ?? 0,
    projectsCount,
    apartmentsAvailable,
    priceFrom: toNullableNumber(
      (
        await prisma.apartment.aggregate({
          where: { status: 'AVAILABLE' },
          _min: { priceMinor: true },
        })
      )._min.priceMinor,
    ),
  };
});
