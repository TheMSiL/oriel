/**
 * Наповнення бази демонстраційними даними ORIEL.
 *
 *   npm run db:seed
 *
 * Дані детерміновані: повторний запуск дає ідентичний результат.
 * Ціни, площі, поверховість і статуси узгоджені між собою — жодних
 * «450 м² на 91 поверсі за 150 000 грн».
 */

import 'dotenv/config';

import { PrismaPg } from '@prisma/adapter-pg';

import { assetPaths, assetSizes } from '../src/data/asset-paths';
import { AWARDS, DOCUMENT_TEMPLATES, MANAGERS } from '../src/data/company-content';
import { FLOOR_PLAN_VIEWBOX, getFloorLayout } from '../src/data/floor-layouts';
import { NEWS } from '../src/data/news-content';
import { OFFERS } from '../src/data/offers-content';
import { MASTERPLAN_VIEWBOX, PROJECTS } from '../src/data/projects-content';
import { FACADE_VIEWBOX } from '../src/data/facade-geometry';
import { buildApartmentPublicId, buildCommercialPublicId } from '../src/lib/utils/slug';
import { PrismaClient } from '../src/generated/prisma/client';
import type { ApartmentStatus } from '../src/generated/prisma/enums';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error('DATABASE_URL не задано');

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

// ─────────────────────────────────────────────────────────────────────────────
// Детермінований генератор
// ─────────────────────────────────────────────────────────────────────────────

function makeRandom(seed: string): () => number {
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  let state = hash >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Ціноутворення
// ─────────────────────────────────────────────────────────────────────────────

const VIEW_FACTOR: Record<string, number> = {
  park: 1.05,
  river: 1.07,
  panoramic: 1.08,
  courtyard: 1.02,
  city: 1,
};

/**
 * Ціна квартири у копійках.
 * Враховує поверх, вид, терасу, дворівневість і статус будинку.
 */
function calculatePrice(params: {
  basePerSqmMinor: number;
  area: number;
  floorNumber: number;
  floorsCount: number;
  view: string;
  hasTerrace: boolean;
  isDuplex: boolean;
  rooms: number;
}): { priceMinor: bigint; pricePerSqmMinor: bigint } {
  const { basePerSqmMinor, area, floorNumber, floorsCount, view, hasTerrace, isDuplex, rooms } =
    params;

  // Нижні поверхи дешевші, верхні — дорожчі, останній має додаткову премію
  const relative = floorsCount <= 1 ? 1 : (floorNumber - 1) / (floorsCount - 1);
  let factor = 0.94 + relative * 0.14;
  if (floorNumber === 1) factor -= 0.03;
  if (floorNumber === floorsCount) factor += 0.03;

  factor *= VIEW_FACTOR[view] ?? 1;
  if (hasTerrace) factor *= 1.03;
  if (isDuplex) factor *= 1.05;
  // Великі площі мають трохи нижчу ціну за м²
  if (rooms >= 3) factor *= 0.98;
  if (rooms === 0) factor *= 1.04;

  const perSqm = Math.round((basePerSqmMinor * factor) / 1000) * 1000;
  const total = Math.round((perSqm * area) / 100_000) * 100_000;

  return { priceMinor: BigInt(total), pricePerSqmMinor: BigInt(Math.round(total / area)) };
}

/**
 * Статус квартири. Розподіл прив'язаний до частки проданого в будинку:
 * нижні поверхи розкуповують швидше, верхні видові тримаються довше.
 */
function pickStatus(
  random: () => number,
  soldRatio: number,
  floorNumber: number,
  floorsCount: number,
): ApartmentStatus {
  const relative = floorsCount <= 1 ? 0.5 : (floorNumber - 1) / (floorsCount - 1);
  const adjusted = Math.min(0.95, Math.max(0.02, soldRatio * (1.25 - relative * 0.5)));
  const roll = random();

  if (roll < adjusted) return 'SOLD';
  if (roll < adjusted + 0.11) return 'RESERVED';
  return 'AVAILABLE';
}

const FEATURE_LIBRARY = [
  { code: 'panoramic-glazing', label: 'Панорамне скління', icon: 'panorama' },
  { code: 'ceiling-3m', label: 'Стеля від 3 метрів', icon: 'move-vertical' },
  { code: 'recuperation', label: 'Рекуперація повітря', icon: 'wind' },
  { code: 'underfloor-heating', label: 'Тепла підлога у санвузлі', icon: 'thermometer-sun' },
  { code: 'smart-meter', label: 'Розумні лічильники', icon: 'gauge' },
  { code: 'laundry-space', label: 'Місце під пральну та сушильну машини', icon: 'washing-machine' },
  { code: 'walk-in-closet', label: 'Гардеробна', icon: 'shirt' },
  { code: 'master-bedroom', label: 'Майстер-спальня із санвузлом', icon: 'bed-double' },
  { code: 'double-orientation', label: 'Вікна на два боки', icon: 'compass' },
  { code: 'storage-room', label: 'Кладова в паркінгу', icon: 'package' },
];

function pickFeatures(
  random: () => number,
  rooms: number,
  hasTerrace: boolean,
): typeof FEATURE_LIBRARY {
  const base = FEATURE_LIBRARY.filter((feature) => {
    if (feature.code === 'walk-in-closet') return rooms >= 2;
    if (feature.code === 'master-bedroom') return rooms >= 3;
    if (feature.code === 'double-orientation') return hasTerrace || rooms >= 3;
    return true;
  });

  const count = 4 + Math.floor(random() * 3);
  const shuffled = [...base].sort(() => random() - 0.5);
  return shuffled.slice(0, count);
}

// ─────────────────────────────────────────────────────────────────────────────
// Очищення
// ─────────────────────────────────────────────────────────────────────────────

async function reset(): Promise<void> {
  await prisma.leadAuditEntry.deleteMany();
  await prisma.leadInterest.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.apartmentFeature.deleteMany();
  await prisma.apartmentImage.deleteMany();
  await prisma.apartmentPlan.deleteMany();
  await prisma.apartment.deleteMany();
  await prisma.floor.deleteMany();
  await prisma.section.deleteMany();
  await prisma.building.deleteMany();
  await prisma.commercialUnit.deleteMany();
  await prisma.constructionStage.deleteMany();
  await prisma.constructionImage.deleteMany();
  await prisma.constructionUpdate.deleteMany();
  await prisma.document.deleteMany();
  await prisma.uploadedFile.deleteMany();
  await prisma.infrastructurePoint.deleteMany();
  await prisma.projectImage.deleteMany();
  await prisma.projectHighlight.deleteMany();
  await prisma.projectFaq.deleteMany();
  await prisma.newsArticle.deleteMany();
  await prisma.offer.deleteMany();
  await prisma.manager.deleteMany();
  await prisma.project.deleteMany();
  await prisma.developer.deleteMany();
}

// ─────────────────────────────────────────────────────────────────────────────
// Seed
// ─────────────────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  const started = Date.now();
  await reset();

  const developer = await prisma.developer.create({
    data: {
      slug: 'oriel',
      name: 'ORIEL',
      legalName: 'ТОВ «ОРІЕЛ ДЕВЕЛОПМЕНТ»',
      tagline: 'Простір, у якому залишаються',
      about:
        'ORIEL проєктує середовище, а не будинки. Ми починаємо з того, як виглядатиме день мешканця, і лише потім малюємо фасад.',
      founded: 2009,
      phone: '+380671234567',
      email: 'sales@oriel.dev',
      address: 'вул. Липова Алея, 14, офіс продажу ORIEL',
      yearsOnMarket: 17,
      completedHouses: 11,
      familiesHoused: 3200,
      squareMetres: 486_000,
    },
  });

  const projectIdBySlug = new Map<string, string>();
  const apartmentIdByPublicId = new Map<string, string>();

  let apartmentCount = 0;
  let floorCount = 0;
  let sectionCount = 0;

  for (const [projectIndex, content] of PROJECTS.entries()) {
    const apartmentsPerFloorTotal = content.buildings.reduce(
      (sum, building) =>
        sum +
        getFloorLayout(building.layoutId).apartmentsPerFloor *
          building.sectionsCount *
          building.floorsCount,
      0,
    );

    const project = await prisma.project.create({
      data: {
        slug: content.slug,
        name: content.name,
        nameUk: content.nameUk,
        tagline: content.tagline,
        district: content.district,
        address: content.address,
        developerId: developer.id,
        status: content.status,
        class: content.class,
        concept: content.concept,
        description: content.description,
        architect: content.architect,
        buildingsCount: content.buildings.length,
        floorsMin: Math.min(...content.buildings.map((building) => building.floorsCount)),
        floorsMax: Math.max(...content.buildings.map((building) => building.floorsCount)),
        apartmentsTotal: apartmentsPerFloorTotal,
        completionYear: content.completionYear,
        completionQuarter: content.completionQuarter,
        landAreaHa: content.landAreaHa,
        greenAreaHa: content.greenAreaHa,
        parkingPlaces: content.parkingPlaces,
        ceilingHeight: content.ceilingHeight,
        latitude: content.latitude,
        longitude: content.longitude,
        heroImage: assetPaths.projectHero(content.slug),
        masterplanImage: assetPaths.projectMasterplan(content.slug),
        cardImage: assetPaths.projectCard(content.slug),
        ogImage: assetPaths.projectOg(content.slug),
        masterplanViewBox: MASTERPLAN_VIEWBOX,
        seoTitle: content.seoTitle,
        seoDescription: content.seoDescription,
        sortOrder: projectIndex,
        highlights: {
          create: content.highlights.map((highlight, index) => ({
            title: highlight.title,
            value: highlight.value,
            description: highlight.description,
            icon: highlight.icon,
            sortOrder: index,
          })),
        },
        faqs: {
          create: content.faqs.map((faq, index) => ({
            question: faq.question,
            answer: faq.answer,
            sortOrder: index,
          })),
        },
        gallery: {
          create: content.gallery.map((item, index) => ({
            url: assetPaths.projectGallery(content.slug, index + 1, item.scene),
            alt: item.alt,
            caption: item.caption ?? null,
            category: item.category,
            width: assetSizes.gallery.width,
            height: assetSizes.gallery.height,
            sortOrder: index,
          })),
        },
        infrastructure: {
          create: content.infrastructure.map((point, index) => ({
            name: point.name,
            category: point.category,
            latitude: content.latitude + point.dLat,
            longitude: content.longitude + point.dLng,
            walkMinutes: point.walkMinutes,
            driveMinutes: point.driveMinutes ?? null,
            distanceM: point.distanceM,
            description: point.description ?? null,
            sortOrder: index,
          })),
        },
      },
    });

    projectIdBySlug.set(content.slug, project.id);

    // ── Будинки → секції → поверхи → квартири ──────────────────────────────
    for (const [buildingIndex, buildingContent] of content.buildings.entries()) {
      const layout = getFloorLayout(buildingContent.layoutId);

      const building = await prisma.building.create({
        data: {
          code: buildingContent.code,
          name: buildingContent.name,
          number: buildingContent.number,
          projectId: project.id,
          status: buildingContent.status,
          floorsCount: buildingContent.floorsCount,
          sectionsCount: buildingContent.sectionsCount,
          completionYear: buildingContent.completionYear,
          completionQuarter: buildingContent.completionQuarter,
          shapePoints: buildingContent.shapePoints,
          labelX: buildingContent.labelX,
          labelY: buildingContent.labelY,
          facadeImage: assetPaths.buildingFacade(content.slug, buildingContent.code),
          facadeViewBox: FACADE_VIEWBOX,
          description: buildingContent.description,
          sortOrder: buildingIndex,
        },
      });

      for (let sectionIndex = 0; sectionIndex < buildingContent.sectionsCount; sectionIndex += 1) {
        const sectionCode = `S${sectionIndex + 1}`;

        const section = await prisma.section.create({
          data: {
            code: sectionCode,
            name: `Секція ${sectionIndex + 1}`,
            number: sectionIndex + 1,
            buildingId: building.id,
            floorsCount: buildingContent.floorsCount,
            facadeX: sectionIndex,
            facadeWidth: buildingContent.sectionsCount,
            sortOrder: sectionIndex,
          },
        });
        sectionCount += 1;

        const apartmentsData: {
          publicId: string;
          number: string;
          floorId: string;
          rooms: number;
          area: number;
          livingArea: number;
          kitchenArea: number | null;
          balconyArea: number | null;
          terraceArea: number | null;
          floorNumber: number;
          priceMinor: bigint;
          pricePerSquareMeterMinor: bigint;
          status: ApartmentStatus;
          hasBalcony: boolean;
          hasTerrace: boolean;
          isDuplex: boolean;
          view: string;
          orientation: string;
          planImage: string;
          furnishedPlanImage: string;
          visual3dImage: string;
          shapePoints: string;
          planType: string;
        }[] = [];

        for (let floorNumber = 1; floorNumber <= buildingContent.floorsCount; floorNumber += 1) {
          const floor = await prisma.floor.create({
            data: {
              number: floorNumber,
              sectionId: section.id,
              buildingId: building.id,
              planImage: assetPaths.floorPlan(layout.id),
              planViewBox: FLOOR_PLAN_VIEWBOX,
              apartmentsCount: layout.apartmentsPerFloor,
            },
          });
          floorCount += 1;

          for (const slot of layout.slots) {
            const random = makeRandom(
              `${content.slug}-${buildingContent.code}-${sectionCode}-${floorNumber}-${slot.index}`,
            );

            const number = String(
              (floorNumber - 1) * layout.apartmentsPerFloor + slot.index,
            ).padStart(2, '0');

            const { priceMinor, pricePerSqmMinor } = calculatePrice({
              basePerSqmMinor: content.basePricePerSqmMinor,
              area: slot.area,
              floorNumber,
              floorsCount: buildingContent.floorsCount,
              view: slot.view,
              hasTerrace: Boolean(slot.terraceArea),
              isDuplex: Boolean(slot.isDuplex),
              rooms: slot.rooms,
            });

            // Дворівневі квартири — лише на двох верхніх поверхах
            const isDuplex =
              Boolean(slot.isDuplex) && floorNumber >= buildingContent.floorsCount - 1;

            apartmentsData.push({
              publicId: buildApartmentPublicId({
                projectSlug: content.slug,
                buildingCode: buildingContent.code,
                sectionCode,
                floorNumber,
                number,
              }),
              number,
              floorId: floor.id,
              rooms: slot.rooms,
              area: slot.area,
              livingArea: slot.livingArea,
              kitchenArea: slot.kitchenArea || null,
              balconyArea: slot.balconyArea ?? null,
              terraceArea: slot.terraceArea ?? null,
              floorNumber,
              priceMinor,
              pricePerSquareMeterMinor: pricePerSqmMinor,
              status: pickStatus(
                random,
                buildingContent.soldRatio,
                floorNumber,
                buildingContent.floorsCount,
              ),
              hasBalcony: Boolean(slot.balconyArea),
              hasTerrace: Boolean(slot.terraceArea),
              isDuplex,
              view: slot.view,
              orientation: slot.orientation,
              planImage: assetPaths.apartmentPlan(slot.planType),
              furnishedPlanImage: assetPaths.apartmentPlanFurnished(slot.planType),
              visual3dImage: assetPaths.apartmentVisual(slot.planType),
              shapePoints: slot.shapePoints,
              planType: slot.planType,
            });
          }
        }

        await prisma.apartment.createMany({
          data: apartmentsData.map((item) => ({
            publicId: item.publicId,
            number: item.number,
            projectId: project.id,
            buildingId: building.id,
            sectionId: section.id,
            floorId: item.floorId,
            rooms: item.rooms,
            area: item.area,
            livingArea: item.livingArea,
            kitchenArea: item.kitchenArea,
            balconyArea: item.balconyArea,
            terraceArea: item.terraceArea,
            floorNumber: item.floorNumber,
            ceilingHeight: content.ceilingHeight,
            priceMinor: item.priceMinor,
            pricePerSquareMeterMinor: item.pricePerSquareMeterMinor,
            status: item.status,
            hasBalcony: item.hasBalcony,
            hasTerrace: item.hasTerrace,
            isDuplex: item.isDuplex,
            view: item.view,
            orientation: item.orientation,
            planImage: item.planImage,
            furnishedPlanImage: item.furnishedPlanImage,
            visual3dImage: item.visual3dImage,
            shapePoints: item.shapePoints,
            completionYear: buildingContent.completionYear,
            completionQuarter: buildingContent.completionQuarter,
            soldAt:
              item.status === 'SOLD'
                ? new Date(2026, (item.floorNumber * 3) % 12, ((item.rooms + 7) % 27) + 1)
                : null,
          })),
        });

        apartmentCount += apartmentsData.length;

        // Характеристики та плани — окремими пакетами
        const created = await prisma.apartment.findMany({
          where: { sectionId: section.id },
          select: { id: true, publicId: true, rooms: true, hasTerrace: true },
        });

        const bySource = new Map(apartmentsData.map((item) => [item.publicId, item]));

        const features = created.flatMap((apartment) => {
          const random = makeRandom(`features-${apartment.publicId}`);
          return pickFeatures(random, apartment.rooms, apartment.hasTerrace).map(
            (feature, index) => ({
              apartmentId: apartment.id,
              code: feature.code,
              label: feature.label,
              icon: feature.icon,
              sortOrder: index,
            }),
          );
        });

        await prisma.apartmentFeature.createMany({ data: features });

        const plans = created.flatMap((apartment) => {
          const source = bySource.get(apartment.publicId);
          if (!source) return [];

          return [
            {
              apartmentId: apartment.id,
              kind: 'SCHEMATIC' as const,
              url: source.planImage,
              alt: `Планування квартири ${apartment.publicId}`,
              width: assetSizes.apartmentPlan.width,
              height: assetSizes.apartmentPlan.height,
              sortOrder: 0,
            },
            {
              apartmentId: apartment.id,
              kind: 'FURNISHED' as const,
              url: source.furnishedPlanImage,
              alt: `Мебльоване планування квартири ${apartment.publicId}`,
              width: assetSizes.apartmentPlan.width,
              height: assetSizes.apartmentPlan.height,
              sortOrder: 1,
            },
            {
              apartmentId: apartment.id,
              kind: 'VISUAL_3D' as const,
              url: source.visual3dImage,
              alt: `Візуалізація інтер'єру квартири ${apartment.publicId}`,
              width: assetSizes.construction.width,
              height: assetSizes.construction.height,
              sortOrder: 2,
            },
          ];
        });

        await prisma.apartmentPlan.createMany({ data: plans });

        for (const apartment of created) {
          apartmentIdByPublicId.set(apartment.publicId, apartment.id);
        }
      }
    }

    // ── Комерційні приміщення ─────────────────────────────────────────────
    await prisma.commercialUnit.createMany({
      data: content.commercial.map((unit, index) => {
        const random = makeRandom(`commercial-${content.slug}-${unit.number}`);
        const perSqm = Math.round((content.basePricePerSqmMinor * 1.18) / 1000) * 1000;
        const total = Math.round((perSqm * unit.area) / 100_000) * 100_000;
        const roll = random();

        return {
          publicId: buildCommercialPublicId({
            projectSlug: content.slug,
            buildingCode: unit.buildingCode,
            number: unit.number,
          }),
          number: unit.number,
          projectId: project.id,
          buildingCode: unit.buildingCode,
          purpose: unit.purpose,
          status:
            roll < 0.2
              ? ('SOLD' as const)
              : roll < 0.32
                ? ('RESERVED' as const)
                : ('AVAILABLE' as const),
          area: unit.area,
          floorNumber: unit.floorNumber,
          ceilingHeight: unit.ceilingHeight,
          priceMinor: BigInt(total),
          pricePerSquareMeterMinor: BigInt(Math.round(total / unit.area)),
          hasSeparateEntrance: unit.hasSeparateEntrance,
          hasShopWindow: unit.hasShopWindow,
          hasVentilation: unit.hasVentilation,
          powerKw: unit.powerKw,
          description: unit.description,
          planImage: assetPaths.commercialPlan(content.slug, unit.number),
          image: assetPaths.commercialImage(content.slug, unit.number),
          createdAt: new Date(2026, index % 12, 1),
        };
      }),
    });

    // ── Хід будівництва: 6 оновлень на комплекс ───────────────────────────
    const updateMonths = [
      { year: 2026, month: 2 },
      { year: 2026, month: 3 },
      { year: 2026, month: 4 },
      { year: 2026, month: 5 },
      { year: 2026, month: 6 },
      { year: 2026, month: 7 },
    ];

    /**
     * Готовність прив'язана до реального стану корпусу, а не до порядкового
     * номера звіту: будинок на етапі фундаменту не може мати «Моноліт 100%».
     */
    const STATUS_PROGRESS: Record<string, number> = {
      FOUNDATION: 18,
      FRAME: 42,
      FACADE: 68,
      FINISHING: 87,
      COMPLETED: 100,
    };

    for (const [updateIndex, period] of updateMonths.entries()) {
      const buildingContent = content.buildings[updateIndex % content.buildings.length]!;
      const target = STATUS_PROGRESS[buildingContent.status] ?? 50;
      // Що старіший звіт, то нижча готовність
      const monthsBack = updateMonths.length - 1 - updateIndex;
      const overall = Math.max(6, Math.min(99, target - monthsBack * 4));

      await prisma.constructionUpdate.create({
        data: {
          projectId: project.id,
          buildingCode: buildingContent.code,
          year: period.year,
          month: period.month,
          date: new Date(period.year, period.month - 1, 26),
          title: `${buildingContent.name}: звіт за ${period.month.toString().padStart(2, '0')}.${period.year}`,
          description: `Роботи на ${buildingContent.name.toLowerCase()} тривають за графіком. ${buildingContent.description}`,
          overallProgress: overall,
          stages: {
            create: content.constructionStages.map((label, stageIndex) => {
              // Ранні етапи випереджають пізні: перший — майже завершений,
              // останній тільки розпочинається.
              const offset = (content.constructionStages.length - 1 - stageIndex) * 18;
              return {
                label,
                progress: Math.max(0, Math.min(100, Math.round(overall - 30 + offset))),
                sortOrder: stageIndex,
              };
            }),
          },
          images: {
            create: [0, 1, 2].map((offset) => {
              const imageIndex = ((updateIndex * 2 + offset) % 12) + 1;
              return {
                url: assetPaths.construction(content.slug, imageIndex),
                alt: `Хід будівництва ${content.name}, ${period.month}.${period.year}, кадр ${offset + 1}`,
                width: assetSizes.construction.width,
                height: assetSizes.construction.height,
                sortOrder: offset,
              };
            }),
          },
        },
      });
    }

    // ── Документи ─────────────────────────────────────────────────────────
    for (const [documentIndex, template] of DOCUMENT_TEMPLATES.entries()) {
      const fileUrl = assetPaths.documentFile(content.slug, documentIndex + 1);

      const file = await prisma.uploadedFile.create({
        data: {
          originalName: `${template.numberPrefix}-${content.slug}-${documentIndex + 1}.pdf`,
          storageKey: `documents/${content.slug}/${documentIndex + 1}`,
          url: fileUrl,
          mimeType: 'application/pdf',
          sizeBytes: 148_000 + documentIndex * 12_400,
        },
      });

      await prisma.document.create({
        data: {
          title: `${template.title} · ${content.name}`,
          category: template.category,
          issuedAt: new Date(2025, documentIndex * 2, 12),
          number: `${template.numberPrefix}-${2025}/${(projectIndex + 1) * 100 + documentIndex + 1}`,
          projectId: project.id,
          fileId: file.id,
          previewImage: assetPaths.documentPreview(content.slug, documentIndex + 1),
          sortOrder: documentIndex,
        },
      });
    }
  }

  // ── Менеджери ───────────────────────────────────────────────────────────
  for (const [index, manager] of MANAGERS.entries()) {
    await prisma.manager.create({
      data: {
        name: manager.name,
        role: manager.role,
        phone: manager.phone,
        email: manager.email,
        photoUrl: assetPaths.manager(manager.slug),
        languages: manager.languages,
        developerId: developer.id,
        projectId: manager.projectSlug ? (projectIdBySlug.get(manager.projectSlug) ?? null) : null,
        sortOrder: index,
      },
    });
  }

  // ── Новини ──────────────────────────────────────────────────────────────
  for (const article of NEWS) {
    await prisma.newsArticle.create({
      data: {
        slug: article.slug,
        title: article.title,
        excerpt: article.excerpt,
        content: article.paragraphs.join('\n\n'),
        category: article.category,
        coverImage: assetPaths.news(article.slug),
        coverAlt: article.coverAlt,
        gallery: [],
        publishedAt: new Date(article.publishedAt),
        readMinutes: article.readMinutes,
        projectId: article.projectSlug ? (projectIdBySlug.get(article.projectSlug) ?? null) : null,
        seoTitle: article.title,
        seoDescription: article.excerpt,
      },
    });
  }

  // ── Акції ───────────────────────────────────────────────────────────────
  for (const [index, offer] of OFFERS.entries()) {
    const matched = await prisma.apartment.findMany({
      where: {
        status: 'AVAILABLE',
        ...(offer.match.projectSlug ? { project: { slug: offer.match.projectSlug } } : {}),
        ...(offer.match.rooms ? { rooms: { in: offer.match.rooms } } : {}),
        ...(offer.match.minArea ? { area: { gte: offer.match.minArea } } : {}),
        ...(offer.match.buildingCodes
          ? { building: { code: { in: offer.match.buildingCodes } } }
          : {}),
      },
      select: { id: true },
      orderBy: { priceMinor: 'asc' },
      take: offer.match.limit,
    });

    await prisma.offer.create({
      data: {
        slug: offer.slug,
        kind: offer.kind,
        title: offer.title,
        subtitle: offer.subtitle,
        description: offer.description,
        conditions: offer.conditions,
        startsAt: new Date(offer.startsAt),
        endsAt: offer.endsAt ? new Date(offer.endsAt) : null,
        badge: offer.badge,
        image: assetPaths.offer(offer.slug),
        projectId: offer.projectSlug ? (projectIdBySlug.get(offer.projectSlug) ?? null) : null,
        sortOrder: index,
        apartments: { connect: matched.map((apartment) => ({ id: apartment.id })) },
      },
    });
  }

  // ── Демонстраційні заявки ───────────────────────────────────────────────
  const managers = await prisma.manager.findMany({ select: { id: true } });
  const demoApartments = await prisma.apartment.findMany({
    where: { status: { not: 'SOLD' } },
    select: { id: true, projectId: true },
    take: 6,
  });

  const leadTypes = ['VIEWING', 'CONSULTATION', 'CALLBACK', 'PAYMENT_PLAN', 'BOOKING'] as const;
  const leadStatuses = ['NEW', 'CONTACTED', 'QUALIFIED', 'VIEWING', 'WON'] as const;

  for (const [index, apartment] of demoApartments.entries()) {
    await prisma.lead.create({
      data: {
        name: [
          'Марія Левченко',
          'Олег Бондар',
          'Ніна Романюк',
          'Юрій Ткач',
          'Аліна Гончар',
          'Павло Сич',
        ][index]!,
        phone: `+38067123${(4600 + index).toString()}`,
        email: `client${index + 1}@example.com`,
        comment: index % 2 === 0 ? 'Прошу зателефонувати після 18:00.' : null,
        type: leadTypes[index % leadTypes.length]!,
        status: leadStatuses[index % leadStatuses.length]!,
        source: 'apartment-page',
        projectId: apartment.projectId,
        apartmentId: apartment.id,
        managerId: managers[index % managers.length]?.id ?? null,
        pageUrl: '/apartments',
        utmSource: index % 2 === 0 ? 'google' : 'instagram',
        utmMedium: index % 2 === 0 ? 'cpc' : 'social',
        utmCampaign: 'demo',
        crmStatus: 'SYNCED',
        crmId: `MOCK-${1000 + index}`,
        crmSyncedAt: new Date(),
        createdAt: new Date(2026, 6, index + 1),
      },
    });
  }

  const seconds = ((Date.now() - started) / 1000).toFixed(1);

  console.info(
    [
      'Готово.',
      `Комплексів: ${PROJECTS.length}`,
      `Будинків: ${PROJECTS.reduce((sum, project) => sum + project.buildings.length, 0)}`,
      `Секцій: ${sectionCount}`,
      `Поверхів: ${floorCount}`,
      `Квартир: ${apartmentCount}`,
      `Комерційних приміщень: ${PROJECTS.reduce((sum, project) => sum + project.commercial.length, 0)}`,
      `Новин: ${NEWS.length}`,
      `Акцій: ${OFFERS.length}`,
      `Нагород у контенті: ${AWARDS.length}`,
      `За ${seconds} с`,
    ].join('\n'),
  );
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
