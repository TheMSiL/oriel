/**
 * Єдиний реєстр шляхів до зображень.
 * Використовується і генератором (`scripts/generate-assets.ts`), і сідом,
 * тому в базі не може опинитися посилання на неіснуючий файл.
 */

const pad = (value: number) => String(value).padStart(2, '0');

export const assetPaths = {
  projectHero: (slug: string) => `/images/projects/${slug}/hero.svg`,
  projectCard: (slug: string) => `/images/projects/${slug}/card.svg`,
  projectMasterplan: (slug: string) => `/images/projects/${slug}/masterplan.svg`,
  projectOg: (slug: string) => `/images/projects/${slug}/og.svg`,
  projectGallery: (slug: string, index: number, scene: string) =>
    `/images/projects/${slug}/gallery/${pad(index)}-${scene}.svg`,
  buildingFacade: (slug: string, code: string) =>
    `/images/projects/${slug}/facades/${code.toLowerCase()}.svg`,
  floorPlan: (layoutId: string) => `/images/floor-plans/${layoutId}.svg`,
  apartmentPlan: (planType: string) => `/images/apartment-plans/${planType}.svg`,
  apartmentPlanFurnished: (planType: string) => `/images/apartment-plans/${planType}-furnished.svg`,
  apartmentVisual: (planType: string) => `/images/apartment-plans/${planType}-3d.svg`,
  construction: (slug: string, index: number) =>
    `/images/projects/${slug}/construction/${pad(index)}.svg`,
  documentPreview: (slug: string, index: number) =>
    `/images/projects/${slug}/documents/${pad(index)}.svg`,
  documentFile: (slug: string, index: number) =>
    `/documents/${slug}/oriel-${slug}-${pad(index)}.pdf`,
  commercialImage: (slug: string, number: string) =>
    `/images/projects/${slug}/commercial/${number}.svg`,
  commercialPlan: (slug: string, number: string) =>
    `/images/projects/${slug}/commercial/${number}-plan.svg`,
  news: (slug: string) => `/images/news/${slug}.svg`,
  offer: (slug: string) => `/images/offers/${slug}.svg`,
  manager: (slug: string) => `/images/team/${slug}.svg`,
  ogDefault: () => `/images/og-default.svg`,
} as const;

/** Розміри зображень — потрібні базі для запобігання CLS. */
export const assetSizes = {
  hero: { width: 2400, height: 1350 },
  card: { width: 1200, height: 1500 },
  gallery: { width: 1600, height: 1067 },
  masterplan: { width: 1600, height: 1000 },
  facade: { width: 900, height: 1200 },
  floorPlan: { width: 1200, height: 900 },
  apartmentPlan: { width: 1000, height: 1000 },
  construction: { width: 1600, height: 1067 },
  news: { width: 1600, height: 1067 },
  offer: { width: 1600, height: 900 },
  manager: { width: 600, height: 750 },
  document: { width: 600, height: 840 },
  og: { width: 1200, height: 630 },
} as const;
