import 'server-only';

import { cache } from 'react';

import { prisma } from '@/lib/db';
import type { BuildingDto, FloorPlanDto, FloorSummaryDto, SectionDto } from '@/types';

type StatusStat = { available: number; reserved: number; sold: number; priceFrom: number | null };

const EMPTY_STAT: StatusStat = { available: 0, reserved: 0, sold: 0, priceFrom: null };

function foldStats<K extends string>(
  rows: {
    key: string;
    status: 'AVAILABLE' | 'RESERVED' | 'SOLD';
    count: number;
    min: bigint | null;
  }[],
): Map<K, StatusStat> {
  const map = new Map<K, StatusStat>();

  for (const row of rows) {
    const current = map.get(row.key as K) ?? { ...EMPTY_STAT };

    if (row.status === 'AVAILABLE') {
      current.available += row.count;
      const price = row.min === null ? null : Number(row.min);
      current.priceFrom =
        price === null ? current.priceFrom : Math.min(current.priceFrom ?? price, price);
    }
    if (row.status === 'RESERVED') current.reserved += row.count;
    if (row.status === 'SOLD') current.sold += row.count;

    map.set(row.key as K, current);
  }

  return map;
}

/** Будинки комплексу з агрегатами доступності — для генплану та селектора. */
export const getProjectBuildings = cache(async (projectId: string): Promise<BuildingDto[]> => {
  const [rows, stats] = await Promise.all([
    prisma.building.findMany({
      where: { projectId },
      orderBy: { sortOrder: 'asc' },
    }),
    prisma.apartment.groupBy({
      by: ['buildingId', 'status'],
      where: { projectId },
      _count: { _all: true },
      _min: { priceMinor: true },
    }),
  ]);

  const byBuilding = foldStats(
    stats.map((row) => ({
      key: row.buildingId,
      status: row.status,
      count: row._count._all,
      min: row._min.priceMinor,
    })),
  );

  return rows.map((row) => {
    const stat = byBuilding.get(row.id) ?? EMPTY_STAT;

    return {
      id: row.id,
      code: row.code,
      name: row.name,
      number: row.number,
      status: row.status,
      floorsCount: row.floorsCount,
      sectionsCount: row.sectionsCount,
      completionYear: row.completionYear,
      completionQuarter: row.completionQuarter,
      shapePoints: row.shapePoints,
      labelX: row.labelX,
      labelY: row.labelY,
      facadeImage: row.facadeImage,
      facadeViewBox: row.facadeViewBox,
      description: row.description,
      availableCount: stat.available,
      priceFromMinor: stat.priceFrom,
    };
  });
});

/** Секції будинку з кількістю вільних квартир. */
export const getBuildingSections = cache(async (buildingId: string): Promise<SectionDto[]> => {
  const [rows, stats] = await Promise.all([
    prisma.section.findMany({ where: { buildingId }, orderBy: { sortOrder: 'asc' } }),
    prisma.apartment.groupBy({
      by: ['sectionId', 'status'],
      where: { buildingId },
      _count: { _all: true },
      _min: { priceMinor: true },
    }),
  ]);

  const bySection = foldStats(
    stats.map((row) => ({
      key: row.sectionId,
      status: row.status,
      count: row._count._all,
      min: row._min.priceMinor,
    })),
  );

  return rows.map((row) => ({
    id: row.id,
    code: row.code,
    name: row.name,
    number: row.number,
    buildingId: row.buildingId,
    floorsCount: row.floorsCount,
    facadeX: row.facadeX,
    facadeWidth: row.facadeWidth,
    availableCount: bySection.get(row.id)?.available ?? 0,
  }));
});

/** Поверхи секції зі статистикою статусів — для підсвітки фасаду. */
export const getSectionFloors = cache(async (sectionId: string): Promise<FloorSummaryDto[]> => {
  const [rows, stats] = await Promise.all([
    prisma.floor.findMany({ where: { sectionId }, orderBy: { number: 'asc' } }),
    prisma.apartment.groupBy({
      by: ['floorId', 'status'],
      where: { sectionId },
      _count: { _all: true },
      _min: { priceMinor: true },
    }),
  ]);

  const byFloor = foldStats(
    stats.map((row) => ({
      key: row.floorId,
      status: row.status,
      count: row._count._all,
      min: row._min.priceMinor,
    })),
  );

  return rows.map((row) => {
    const stat = byFloor.get(row.id) ?? EMPTY_STAT;

    return {
      id: row.id,
      number: row.number,
      sectionId: row.sectionId,
      apartmentsCount: row.apartmentsCount,
      availableCount: stat.available,
      reservedCount: stat.reserved,
      soldCount: stat.sold,
      priceFromMinor: stat.priceFrom,
    };
  });
});

/** План конкретного поверху з квартирами. */
export const getFloorPlan = cache(async (floorId: string): Promise<FloorPlanDto | null> => {
  const floor = await prisma.floor.findUnique({
    where: { id: floorId },
    include: {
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
  });

  if (!floor) return null;

  const apartments = floor.apartments.map((apartment) => ({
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

  const available = apartments.filter((item) => item.status === 'AVAILABLE');

  return {
    id: floor.id,
    number: floor.number,
    sectionId: floor.sectionId,
    apartmentsCount: floor.apartmentsCount,
    availableCount: available.length,
    reservedCount: apartments.filter((item) => item.status === 'RESERVED').length,
    soldCount: apartments.filter((item) => item.status === 'SOLD').length,
    priceFromMinor:
      available.length > 0 ? Math.min(...available.map((item) => item.priceMinor)) : null,
    planImage: floor.planImage,
    planViewBox: floor.planViewBox,
    apartments,
  };
});
