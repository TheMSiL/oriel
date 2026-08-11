/**
 * DTO, які перетинають межу сервер → клієнт.
 * Prisma-типи (Decimal, BigInt) сюди не потрапляють: усе зводиться до
 * серіалізовуваних number/string на рівні мапперів у `server/queries`.
 */

export type {
  ApartmentPlanKind,
  ApartmentStatus,
  BuildingStatus,
  CommercialPurpose,
  CommercialStatus,
  CrmSyncStatus,
  DocumentCategory,
  InfrastructureCategory,
  LeadStatus,
  LeadType,
  MediaCategory,
  NewsCategory,
  OfferKind,
  ProjectClass,
  ProjectStatus,
} from '@/generated/prisma/enums';

import type {
  ApartmentStatus,
  BuildingStatus,
  CommercialPurpose,
  CommercialStatus,
  DocumentCategory,
  InfrastructureCategory,
  MediaCategory,
  NewsCategory,
  OfferKind,
  ProjectClass,
  ProjectStatus,
} from '@/generated/prisma/enums';

// ─── Проєкт ──────────────────────────────────────────────────────────────────

export type ProjectCardDto = {
  id: string;
  slug: string;
  name: string;
  nameUk: string;
  tagline: string;
  district: string;
  status: ProjectStatus;
  class: ProjectClass;
  description: string;
  buildingsCount: number;
  floorsMin: number;
  floorsMax: number;
  completionYear: number;
  completionQuarter: number;
  priceFromMinor: number | null;
  availableCount: number;
  cardImage: string;
  heroImage: string;
};

export type ProjectHighlightDto = {
  id: string;
  title: string;
  value: string;
  description: string | null;
  icon: string;
};

export type ProjectImageDto = {
  id: string;
  url: string;
  alt: string;
  category: MediaCategory;
  width: number;
  height: number;
  caption: string | null;
};

export type ProjectFaqDto = {
  id: string;
  question: string;
  answer: string;
};

export type ProjectDetailDto = ProjectCardDto & {
  address: string;
  concept: string;
  architect: string;
  apartmentsTotal: number;
  landAreaHa: number;
  greenAreaHa: number;
  parkingPlaces: number;
  ceilingHeight: number;
  latitude: number;
  longitude: number;
  masterplanImage: string;
  masterplanViewBox: string;
  ogImage: string;
  seoTitle: string | null;
  seoDescription: string | null;
  highlights: ProjectHighlightDto[];
  faqs: ProjectFaqDto[];
};

// ─── Будинок / секція / поверх ───────────────────────────────────────────────

export type BuildingDto = {
  id: string;
  code: string;
  name: string;
  number: number;
  status: BuildingStatus;
  floorsCount: number;
  sectionsCount: number;
  completionYear: number;
  completionQuarter: number;
  shapePoints: string;
  labelX: number;
  labelY: number;
  facadeImage: string | null;
  facadeViewBox: string;
  description: string | null;
  availableCount: number;
  priceFromMinor: number | null;
};

export type SectionDto = {
  id: string;
  code: string;
  name: string;
  number: number;
  buildingId: string;
  floorsCount: number;
  facadeX: number;
  facadeWidth: number;
  availableCount: number;
};

export type FloorSummaryDto = {
  id: string;
  number: number;
  sectionId: string;
  apartmentsCount: number;
  availableCount: number;
  reservedCount: number;
  soldCount: number;
  priceFromMinor: number | null;
};

export type FloorPlanDto = FloorSummaryDto & {
  planImage: string;
  planViewBox: string;
  apartments: ApartmentOnFloorDto[];
};

export type ApartmentOnFloorDto = {
  id: string;
  publicId: string;
  number: string;
  rooms: number;
  area: number;
  priceMinor: number;
  status: ApartmentStatus;
  shapePoints: string | null;
  view: string | null;
  orientation: string | null;
};

// ─── Квартира ────────────────────────────────────────────────────────────────

export type ApartmentCardDto = {
  id: string;
  publicId: string;
  number: string;
  rooms: number;
  area: number;
  floorNumber: number;
  floorsTotal: number;
  priceMinor: number;
  pricePerSquareMeterMinor: number;
  status: ApartmentStatus;
  hasBalcony: boolean;
  hasTerrace: boolean;
  isDuplex: boolean;
  view: string | null;
  planImage: string;
  projectSlug: string;
  projectName: string;
  buildingName: string;
  buildingCode: string;
  sectionName: string;
  completionYear: number;
  completionQuarter: number;
};

export type ApartmentFeatureDto = {
  id: string;
  code: string;
  label: string;
  icon: string;
};

export type ApartmentDetailDto = ApartmentCardDto & {
  projectId: string;
  buildingId: string;
  sectionId: string;
  floorId: string;
  sectionCode: string;
  projectDistrict: string;
  livingArea: number | null;
  kitchenArea: number | null;
  balconyArea: number | null;
  terraceArea: number | null;
  ceilingHeight: number;
  orientation: string | null;
  furnishedPlanImage: string | null;
  visual3dImage: string | null;
  shapePoints: string | null;
  features: ApartmentFeatureDto[];
  floorPlanImage: string;
  floorPlanViewBox: string;
  neighboursOnFloor: ApartmentOnFloorDto[];
  soldAt: string | null;
};

// ─── Комерція ────────────────────────────────────────────────────────────────

export type CommercialUnitDto = {
  id: string;
  publicId: string;
  number: string;
  projectSlug: string;
  projectName: string;
  buildingCode: string;
  purpose: CommercialPurpose;
  status: CommercialStatus;
  area: number;
  floorNumber: number;
  ceilingHeight: number;
  priceMinor: number;
  pricePerSquareMeterMinor: number;
  hasSeparateEntrance: boolean;
  hasShopWindow: boolean;
  hasVentilation: boolean;
  powerKw: number;
  description: string;
  planImage: string;
  image: string;
};

// ─── Інфраструктура ──────────────────────────────────────────────────────────

export type InfrastructurePointDto = {
  id: string;
  name: string;
  category: InfrastructureCategory;
  latitude: number;
  longitude: number;
  walkMinutes: number;
  driveMinutes: number | null;
  distanceM: number;
  description: string | null;
};

// ─── Будівництво ─────────────────────────────────────────────────────────────

export type ConstructionStageDto = {
  id: string;
  label: string;
  progress: number;
};

export type ConstructionImageDto = {
  id: string;
  url: string;
  alt: string;
  width: number;
  height: number;
};

export type ConstructionUpdateDto = {
  id: string;
  buildingCode: string | null;
  year: number;
  month: number;
  date: string;
  title: string;
  description: string;
  overallProgress: number;
  videoUrl: string | null;
  stages: ConstructionStageDto[];
  images: ConstructionImageDto[];
};

// ─── Документи ───────────────────────────────────────────────────────────────

export type DocumentDto = {
  id: string;
  title: string;
  category: DocumentCategory;
  issuedAt: string;
  number: string | null;
  previewImage: string | null;
  fileUrl: string;
  fileId: string;
  mimeType: string;
  sizeBytes: number;
};

// ─── Новини та акції ─────────────────────────────────────────────────────────

export type NewsCardDto = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: NewsCategory;
  coverImage: string;
  coverAlt: string;
  publishedAt: string;
  readMinutes: number;
  projectName: string | null;
};

export type NewsArticleDto = NewsCardDto & {
  content: string;
  gallery: string[];
  projectSlug: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
};

export type OfferDto = {
  id: string;
  slug: string;
  kind: OfferKind;
  title: string;
  subtitle: string;
  description: string;
  conditions: string[];
  startsAt: string;
  endsAt: string | null;
  badge: string | null;
  image: string;
  projectSlug: string | null;
  projectName: string | null;
  apartmentsCount: number;
};

// ─── Загальне ────────────────────────────────────────────────────────────────

export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  perPage: number;
  pageCount: number;
};
