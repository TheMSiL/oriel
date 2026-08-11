import 'server-only';

import { cache } from 'react';

import { prisma } from '@/lib/db';
import type { CommercialPurpose, CommercialUnitDto } from '@/types';

const SELECT = {
  id: true,
  publicId: true,
  number: true,
  buildingCode: true,
  purpose: true,
  status: true,
  area: true,
  floorNumber: true,
  ceilingHeight: true,
  priceMinor: true,
  pricePerSquareMeterMinor: true,
  hasSeparateEntrance: true,
  hasShopWindow: true,
  hasVentilation: true,
  powerKw: true,
  description: true,
  planImage: true,
  image: true,
  project: { select: { slug: true, name: true } },
} as const;

type Row = {
  id: string;
  publicId: string;
  number: string;
  buildingCode: string;
  purpose: CommercialUnitDto['purpose'];
  status: CommercialUnitDto['status'];
  area: unknown;
  floorNumber: number;
  ceilingHeight: unknown;
  priceMinor: bigint;
  pricePerSquareMeterMinor: bigint;
  hasSeparateEntrance: boolean;
  hasShopWindow: boolean;
  hasVentilation: boolean;
  powerKw: number;
  description: string;
  planImage: string;
  image: string;
  project: { slug: string; name: string };
};

function toDto(row: Row): CommercialUnitDto {
  return {
    id: row.id,
    publicId: row.publicId,
    number: row.number,
    projectSlug: row.project.slug,
    projectName: row.project.name,
    buildingCode: row.buildingCode,
    purpose: row.purpose,
    status: row.status,
    area: Number(row.area),
    floorNumber: row.floorNumber,
    ceilingHeight: Number(row.ceilingHeight),
    priceMinor: Number(row.priceMinor),
    pricePerSquareMeterMinor: Number(row.pricePerSquareMeterMinor),
    hasSeparateEntrance: row.hasSeparateEntrance,
    hasShopWindow: row.hasShopWindow,
    hasVentilation: row.hasVentilation,
    powerKw: row.powerKw,
    description: row.description,
    planImage: row.planImage,
    image: row.image,
  };
}

export type CommercialFilters = {
  project: string[];
  purpose: CommercialPurpose[];
  areaFrom?: number;
  areaTo?: number;
  floor?: number;
};

export async function searchCommercialUnits(
  filters: CommercialFilters,
): Promise<CommercialUnitDto[]> {
  const rows = await prisma.commercialUnit.findMany({
    where: {
      ...(filters.project.length > 0 ? { project: { slug: { in: filters.project } } } : {}),
      ...(filters.purpose.length > 0 ? { purpose: { in: filters.purpose } } : {}),
      ...(filters.floor !== undefined ? { floorNumber: filters.floor } : {}),
      ...(filters.areaFrom !== undefined || filters.areaTo !== undefined
        ? {
            area: {
              ...(filters.areaFrom !== undefined ? { gte: filters.areaFrom } : {}),
              ...(filters.areaTo !== undefined ? { lte: filters.areaTo } : {}),
            },
          }
        : {}),
    },
    orderBy: [{ status: 'asc' }, { priceMinor: 'asc' }],
    select: SELECT,
  });

  return rows.map(toDto);
}

export const getCommercialFacets = cache(async () => {
  const [byPurpose, byProject, aggregate] = await Promise.all([
    prisma.commercialUnit.groupBy({ by: ['purpose'], _count: { _all: true } }),
    prisma.commercialUnit.groupBy({ by: ['projectId'], _count: { _all: true } }),
    prisma.commercialUnit.aggregate({ _min: { area: true }, _max: { area: true } }),
  ]);

  const projects = await prisma.project.findMany({
    where: { id: { in: byProject.map((row) => row.projectId) } },
    select: { id: true, slug: true, name: true },
    orderBy: { sortOrder: 'asc' },
  });

  const countByProject = new Map(byProject.map((row) => [row.projectId, row._count._all]));

  return {
    purposes: byPurpose.map((row) => ({ value: row.purpose, count: row._count._all })),
    projects: projects.map((project) => ({
      slug: project.slug,
      name: project.name,
      count: countByProject.get(project.id) ?? 0,
    })),
    area: {
      min: Math.floor(Number(aggregate._min.area ?? 0)),
      max: Math.ceil(Number(aggregate._max.area ?? 0)),
    },
  };
});

export const getCommercialPublicIds = cache(async (): Promise<string[]> => {
  const rows = await prisma.commercialUnit.findMany({ select: { publicId: true } });
  return rows.map((row) => row.publicId);
});

export const getCommercialUnit = cache(
  async (publicId: string): Promise<CommercialUnitDto | null> => {
    const row = await prisma.commercialUnit.findUnique({ where: { publicId }, select: SELECT });
    return row ? toDto(row) : null;
  },
);

export const getSimilarCommercialUnits = cache(
  async (unit: CommercialUnitDto, limit = 3): Promise<CommercialUnitDto[]> => {
    const rows = await prisma.commercialUnit.findMany({
      where: {
        status: 'AVAILABLE',
        publicId: { not: unit.publicId },
        purpose: unit.purpose,
      },
      orderBy: { priceMinor: 'asc' },
      take: limit,
      select: SELECT,
    });

    return rows.map(toDto);
  },
);
