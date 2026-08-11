import 'server-only';

import { cache } from 'react';

import { prisma } from '@/lib/db';
import type { ApartmentSearchParams } from '@/lib/search/apartment-params';
import type { Prisma } from '@/generated/prisma/client';
import type { ApartmentCardDto, ApartmentDetailDto, ApartmentOnFloorDto, Paginated } from '@/types';

/**
 * Побудова умови вибірки. Фільтрація повністю серверна:
 * клієнт ніколи не отримує повний список квартир.
 */
export function buildApartmentWhere(params: ApartmentSearchParams): Prisma.ApartmentWhereInput {
  const where: Prisma.ApartmentWhereInput = {};

  if (params.project.length > 0) where.project = { slug: { in: params.project } };
  if (params.building.length > 0) where.building = { code: { in: params.building } };
  if (params.rooms.length > 0) where.rooms = { in: params.rooms };
  if (params.status.length > 0) where.status = { in: params.status };
  if (params.view.length > 0) where.view = { in: params.view };
  if (params.balcony !== undefined) where.hasBalcony = params.balcony;
  if (params.terrace !== undefined) where.hasTerrace = params.terrace;
  if (params.duplex !== undefined) where.isDuplex = params.duplex;

  // Ціни в UI — гривні, у базі — копійки
  if (params.priceFrom !== undefined || params.priceTo !== undefined) {
    where.priceMinor = {
      ...(params.priceFrom !== undefined
        ? { gte: BigInt(Math.round(params.priceFrom * 100)) }
        : {}),
      ...(params.priceTo !== undefined ? { lte: BigInt(Math.round(params.priceTo * 100)) } : {}),
    };
  }

  if (params.areaFrom !== undefined || params.areaTo !== undefined) {
    where.area = {
      ...(params.areaFrom !== undefined ? { gte: params.areaFrom } : {}),
      ...(params.areaTo !== undefined ? { lte: params.areaTo } : {}),
    };
  }

  if (params.floorFrom !== undefined || params.floorTo !== undefined) {
    where.floorNumber = {
      ...(params.floorFrom !== undefined ? { gte: params.floorFrom } : {}),
      ...(params.floorTo !== undefined ? { lte: params.floorTo } : {}),
    };
  }

  return where;
}

function buildOrderBy(
  sort: ApartmentSearchParams['sort'],
): Prisma.ApartmentOrderByWithRelationInput[] {
  switch (sort) {
    case 'price-desc':
      return [{ priceMinor: 'desc' }, { publicId: 'asc' }];
    case 'area-asc':
      return [{ area: 'asc' }, { publicId: 'asc' }];
    case 'area-desc':
      return [{ area: 'desc' }, { publicId: 'asc' }];
    case 'floor-asc':
      return [{ floorNumber: 'asc' }, { publicId: 'asc' }];
    case 'floor-desc':
      return [{ floorNumber: 'desc' }, { publicId: 'asc' }];
    default:
      return [{ priceMinor: 'asc' }, { publicId: 'asc' }];
  }
}

const CARD_SELECT = {
  id: true,
  publicId: true,
  number: true,
  rooms: true,
  area: true,
  floorNumber: true,
  priceMinor: true,
  pricePerSquareMeterMinor: true,
  status: true,
  hasBalcony: true,
  hasTerrace: true,
  isDuplex: true,
  view: true,
  planImage: true,
  completionYear: true,
  completionQuarter: true,
  project: { select: { slug: true, name: true } },
  building: { select: { name: true, code: true, floorsCount: true } },
  section: { select: { name: true, code: true } },
} as const;

type CardRow = {
  id: string;
  publicId: string;
  number: string;
  rooms: number;
  area: unknown;
  floorNumber: number;
  priceMinor: bigint;
  pricePerSquareMeterMinor: bigint;
  status: ApartmentCardDto['status'];
  hasBalcony: boolean;
  hasTerrace: boolean;
  isDuplex: boolean;
  view: string | null;
  planImage: string;
  completionYear: number;
  completionQuarter: number;
  project: { slug: string; name: string };
  building: { name: string; code: string; floorsCount: number };
  section: { name: string; code: string };
};

function toCard(row: CardRow): ApartmentCardDto {
  return {
    id: row.id,
    publicId: row.publicId,
    number: row.number,
    rooms: row.rooms,
    area: Number(row.area),
    floorNumber: row.floorNumber,
    floorsTotal: row.building.floorsCount,
    priceMinor: Number(row.priceMinor),
    pricePerSquareMeterMinor: Number(row.pricePerSquareMeterMinor),
    status: row.status,
    hasBalcony: row.hasBalcony,
    hasTerrace: row.hasTerrace,
    isDuplex: row.isDuplex,
    view: row.view,
    planImage: row.planImage,
    projectSlug: row.project.slug,
    projectName: row.project.name,
    buildingName: row.building.name,
    buildingCode: row.building.code,
    sectionName: row.section.name,
    completionYear: row.completionYear,
    completionQuarter: row.completionQuarter,
  };
}

/** Пошук квартир із пагінацією. Count і сторінка беруться однією транзакцією. */
export async function searchApartments(
  params: ApartmentSearchParams,
): Promise<Paginated<ApartmentCardDto>> {
  const where = buildApartmentWhere(params);
  const perPage = params.perPage;

  const [total, rows] = await prisma.$transaction([
    prisma.apartment.count({ where }),
    prisma.apartment.findMany({
      where,
      orderBy: buildOrderBy(params.sort),
      skip: (params.page - 1) * perPage,
      take: perPage,
      select: CARD_SELECT,
    }),
  ]);

  const pageCount = Math.max(1, Math.ceil(total / perPage));

  return {
    items: rows.map(toCard),
    total,
    page: Math.min(params.page, pageCount),
    perPage,
    pageCount,
  };
}

export type ApartmentFacets = {
  rooms: { value: number; count: number }[];
  projects: { slug: string; name: string; count: number }[];
  views: { value: string; count: number }[];
  price: { min: number; max: number };
  area: { min: number; max: number };
  floor: { min: number; max: number };
  statuses: { value: ApartmentCardDto['status']; count: number }[];
};

/**
 * Межі та лічильники для панелі фільтрів.
 * Рахуються по всьому фонду, а не по поточній вибірці, щоб діапазони
 * повзунків не «стрибали» під час налаштування фільтра.
 */
export const getApartmentFacets = cache(async (): Promise<ApartmentFacets> => {
  const [byRooms, byProject, byView, byStatus, aggregate] = await Promise.all([
    prisma.apartment.groupBy({ by: ['rooms'], _count: { _all: true }, orderBy: { rooms: 'asc' } }),
    prisma.apartment.groupBy({ by: ['projectId'], _count: { _all: true } }),
    prisma.apartment.groupBy({ by: ['view'], _count: { _all: true } }),
    prisma.apartment.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.apartment.aggregate({
      _min: { priceMinor: true, area: true, floorNumber: true },
      _max: { priceMinor: true, area: true, floorNumber: true },
    }),
  ]);

  const projects = await prisma.project.findMany({
    where: { id: { in: byProject.map((row) => row.projectId) } },
    select: { id: true, slug: true, name: true, sortOrder: true },
    orderBy: { sortOrder: 'asc' },
  });

  const countByProject = new Map(byProject.map((row) => [row.projectId, row._count._all]));

  return {
    rooms: byRooms.map((row) => ({ value: row.rooms, count: row._count._all })),
    projects: projects.map((project) => ({
      slug: project.slug,
      name: project.name,
      count: countByProject.get(project.id) ?? 0,
    })),
    views: byView
      .filter((row): row is typeof row & { view: string } => row.view !== null)
      .map((row) => ({ value: row.view, count: row._count._all }))
      .sort((a, b) => b.count - a.count),
    statuses: byStatus.map((row) => ({ value: row.status, count: row._count._all })),
    price: {
      min: Math.floor(Number(aggregate._min.priceMinor ?? 0) / 100),
      max: Math.ceil(Number(aggregate._max.priceMinor ?? 0) / 100),
    },
    area: {
      min: Math.floor(Number(aggregate._min.area ?? 0)),
      max: Math.ceil(Number(aggregate._max.area ?? 0)),
    },
    floor: {
      min: aggregate._min.floorNumber ?? 1,
      max: aggregate._max.floorNumber ?? 1,
    },
  };
});

export const getApartmentPublicIds = cache(async (limit?: number): Promise<string[]> => {
  const rows = await prisma.apartment.findMany({
    select: { publicId: true },
    orderBy: { publicId: 'asc' },
    ...(limit ? { take: limit } : {}),
  });
  return rows.map((row) => row.publicId);
});

/** Повна картка квартири. */
export const getApartmentByPublicId = cache(
  async (publicId: string): Promise<ApartmentDetailDto | null> => {
    const row = await prisma.apartment.findUnique({
      where: { publicId },
      include: {
        project: { select: { id: true, slug: true, name: true, district: true } },
        building: { select: { id: true, name: true, code: true, floorsCount: true } },
        section: { select: { id: true, name: true, code: true } },
        floor: {
          select: {
            id: true,
            planImage: true,
            planViewBox: true,
            apartments: {
              orderBy: { number: 'asc' },
              select: {
                id: true,
                publicId: true,
                number: true,
                rooms: true,
                area: true,
                priceMinor: true,
                status: true,
                shapePoints: true,
                view: true,
                orientation: true,
              },
            },
          },
        },
        features: { orderBy: { sortOrder: 'asc' } },
      },
    });

    if (!row) return null;

    const neighbours: ApartmentOnFloorDto[] = row.floor.apartments.map((apartment) => ({
      id: apartment.id,
      publicId: apartment.publicId,
      number: apartment.number,
      rooms: apartment.rooms,
      area: Number(apartment.area),
      priceMinor: Number(apartment.priceMinor),
      status: apartment.status,
      shapePoints: apartment.shapePoints,
      view: apartment.view,
      orientation: apartment.orientation,
    }));

    return {
      ...toCard({
        ...row,
        project: { slug: row.project.slug, name: row.project.name },
        building: {
          name: row.building.name,
          code: row.building.code,
          floorsCount: row.building.floorsCount,
        },
        section: { name: row.section.name, code: row.section.code },
      }),
      projectId: row.project.id,
      buildingId: row.building.id,
      sectionId: row.section.id,
      floorId: row.floor.id,
      sectionCode: row.section.code,
      projectDistrict: row.project.district,
      livingArea: row.livingArea === null ? null : Number(row.livingArea),
      kitchenArea: row.kitchenArea === null ? null : Number(row.kitchenArea),
      balconyArea: row.balconyArea === null ? null : Number(row.balconyArea),
      terraceArea: row.terraceArea === null ? null : Number(row.terraceArea),
      ceilingHeight: Number(row.ceilingHeight),
      orientation: row.orientation,
      furnishedPlanImage: row.furnishedPlanImage,
      visual3dImage: row.visual3dImage,
      shapePoints: row.shapePoints,
      features: row.features.map((feature) => ({
        id: feature.id,
        code: feature.code,
        label: feature.label,
        icon: feature.icon,
      })),
      floorPlanImage: row.floor.planImage,
      floorPlanViewBox: row.floor.planViewBox,
      neighboursOnFloor: neighbours,
      soldAt: row.soldAt ? row.soldAt.toISOString() : null,
    };
  },
);

/** Схожі квартири — потрібні для проданих лотів, щоб сторінка не була глухим кутом. */
export const getSimilarApartments = cache(
  async (apartment: ApartmentDetailDto, limit = 3): Promise<ApartmentCardDto[]> => {
    const rows = await prisma.apartment.findMany({
      where: {
        status: 'AVAILABLE',
        publicId: { not: apartment.publicId },
        rooms: apartment.rooms,
        project: { slug: apartment.projectSlug },
      },
      orderBy: { priceMinor: 'asc' },
      take: limit,
      select: CARD_SELECT,
    });

    if (rows.length >= limit) return rows.map(toCard);

    const extra = await prisma.apartment.findMany({
      where: {
        status: 'AVAILABLE',
        rooms: apartment.rooms,
        publicId: { notIn: [apartment.publicId, ...rows.map((row) => row.publicId)] },
      },
      orderBy: { priceMinor: 'asc' },
      take: limit - rows.length,
      select: CARD_SELECT,
    });

    return [...rows, ...extra].map(toCard);
  },
);

/** Резолв списку порівняння. Браузеру не довіряємо — перевіряємо існування. */
export async function resolveApartmentsByPublicIds(
  publicIds: string[],
): Promise<ApartmentCardDto[]> {
  if (publicIds.length === 0) return [];

  const rows = await prisma.apartment.findMany({
    where: { publicId: { in: publicIds.slice(0, 4) } },
    select: CARD_SELECT,
  });

  // Зберігаємо порядок, у якому користувач додавав квартири
  const byId = new Map(rows.map((row) => [row.publicId, toCard(row)]));
  return publicIds
    .map((id) => byId.get(id))
    .filter((item): item is ApartmentCardDto => Boolean(item));
}
