import 'server-only';

import { cache } from 'react';

import { prisma } from '@/lib/db';
import type { ApartmentCardDto, OfferDto } from '@/types';

const SELECT = {
  id: true,
  slug: true,
  kind: true,
  title: true,
  subtitle: true,
  description: true,
  conditions: true,
  startsAt: true,
  endsAt: true,
  badge: true,
  image: true,
  project: { select: { slug: true, name: true } },
  _count: { select: { apartments: true } },
} as const;

type Row = {
  id: string;
  slug: string;
  kind: OfferDto['kind'];
  title: string;
  subtitle: string;
  description: string;
  conditions: string[];
  startsAt: Date;
  endsAt: Date | null;
  badge: string | null;
  image: string;
  project: { slug: string; name: string } | null;
  _count: { apartments: number };
};

function toDto(row: Row): OfferDto {
  return {
    id: row.id,
    slug: row.slug,
    kind: row.kind,
    title: row.title,
    subtitle: row.subtitle,
    description: row.description,
    conditions: row.conditions,
    startsAt: row.startsAt.toISOString(),
    endsAt: row.endsAt ? row.endsAt.toISOString() : null,
    badge: row.badge,
    image: row.image,
    projectSlug: row.project?.slug ?? null,
    projectName: row.project?.name ?? null,
    apartmentsCount: row._count.apartments,
  };
}

export const getOffers = cache(async (): Promise<OfferDto[]> => {
  const rows = await prisma.offer.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
    select: SELECT,
  });

  return rows.map(toDto);
});

export const getOfferSlugs = cache(async (): Promise<string[]> => {
  const rows = await prisma.offer.findMany({ where: { isActive: true }, select: { slug: true } });
  return rows.map((row) => row.slug);
});

export const getOffer = cache(async (slug: string): Promise<OfferDto | null> => {
  const row = await prisma.offer.findFirst({ where: { slug, isActive: true }, select: SELECT });
  return row ? toDto(row) : null;
});

/** Квартири, на які поширюється акція. */
export const getOfferApartments = cache(
  async (slug: string, limit = 6): Promise<ApartmentCardDto[]> => {
    const offer = await prisma.offer.findFirst({
      where: { slug, isActive: true },
      select: {
        apartments: {
          where: { status: 'AVAILABLE' },
          orderBy: { priceMinor: 'asc' },
          take: limit,
          select: {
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
            section: { select: { name: true } },
          },
        },
      },
    });

    if (!offer) return [];

    return offer.apartments.map((apartment) => ({
      id: apartment.id,
      publicId: apartment.publicId,
      number: apartment.number,
      rooms: apartment.rooms,
      area: Number(apartment.area),
      floorNumber: apartment.floorNumber,
      floorsTotal: apartment.building.floorsCount,
      priceMinor: Number(apartment.priceMinor),
      pricePerSquareMeterMinor: Number(apartment.pricePerSquareMeterMinor),
      status: apartment.status,
      hasBalcony: apartment.hasBalcony,
      hasTerrace: apartment.hasTerrace,
      isDuplex: apartment.isDuplex,
      view: apartment.view,
      planImage: apartment.planImage,
      projectSlug: apartment.project.slug,
      projectName: apartment.project.name,
      buildingName: apartment.building.name,
      buildingCode: apartment.building.code,
      sectionName: apartment.section.name,
      completionYear: apartment.completionYear,
      completionQuarter: apartment.completionQuarter,
    }));
  },
);
