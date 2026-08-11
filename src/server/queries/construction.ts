import 'server-only';

import { cache } from 'react';

import { prisma } from '@/lib/db';
import type { ConstructionUpdateDto } from '@/types';

const UPDATE_INCLUDE = {
  stages: { orderBy: { sortOrder: 'asc' } },
  images: { orderBy: { sortOrder: 'asc' } },
} as const;

type UpdateRow = {
  id: string;
  buildingCode: string | null;
  year: number;
  month: number;
  date: Date;
  title: string;
  description: string;
  overallProgress: number;
  videoUrl: string | null;
  stages: { id: string; label: string; progress: number }[];
  images: { id: string; url: string; alt: string; width: number; height: number }[];
};

function toDto(row: UpdateRow): ConstructionUpdateDto {
  return {
    id: row.id,
    buildingCode: row.buildingCode,
    year: row.year,
    month: row.month,
    date: row.date.toISOString(),
    title: row.title,
    description: row.description,
    overallProgress: row.overallProgress,
    videoUrl: row.videoUrl,
    stages: row.stages.map((stage) => ({
      id: stage.id,
      label: stage.label,
      progress: stage.progress,
    })),
    images: row.images.map((image) => ({
      id: image.id,
      url: image.url,
      alt: image.alt,
      width: image.width,
      height: image.height,
    })),
  };
}

/** Усі оновлення ЖК — для сторінки ходу будівництва. */
export const getConstructionUpdates = cache(
  async (projectId: string): Promise<ConstructionUpdateDto[]> => {
    const rows = await prisma.constructionUpdate.findMany({
      where: { projectId },
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
      include: UPDATE_INCLUDE,
    });

    return rows.map(toDto);
  },
);

/** Найсвіжіше оновлення по кожному ЖК — для головної. */
export const getLatestConstructionUpdates = cache(
  async (
    limit = 3,
  ): Promise<{ projectSlug: string; projectName: string; update: ConstructionUpdateDto }[]> => {
    const projects = await prisma.project.findMany({
      where: { isPublished: true },
      orderBy: { sortOrder: 'asc' },
      take: limit,
      select: {
        slug: true,
        name: true,
        constructionUpdates: {
          orderBy: [{ year: 'desc' }, { month: 'desc' }],
          take: 1,
          include: UPDATE_INCLUDE,
        },
      },
    });

    return projects.flatMap((project) => {
      const update = project.constructionUpdates[0];
      if (!update) return [];
      return [{ projectSlug: project.slug, projectName: project.name, update: toDto(update) }];
    });
  },
);

/** Роки та місяці, за які є оновлення — для фільтра. */
export const getConstructionPeriods = cache(async (projectId: string) => {
  const rows = await prisma.constructionUpdate.findMany({
    where: { projectId },
    select: { year: true, month: true },
    orderBy: [{ year: 'desc' }, { month: 'desc' }],
  });

  const byYear = new Map<number, number[]>();
  for (const row of rows) {
    const months = byYear.get(row.year) ?? [];
    if (!months.includes(row.month)) months.push(row.month);
    byYear.set(row.year, months);
  }

  return [...byYear.entries()]
    .map(([year, months]) => ({ year, months: months.sort((a, b) => b - a) }))
    .sort((a, b) => b.year - a.year);
});
