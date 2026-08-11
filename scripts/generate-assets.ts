/**
 * Генератор візуальних ассетів ORIEL.
 *
 *   npx tsx scripts/generate-assets.ts
 *
 * Створює всі SVG у `public/images` та placeholder-документи у `public/documents`.
 * Генерація детермінована: повторний запуск не змінює жодного байта.
 */

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { assetPaths } from '../src/data/asset-paths';
import { MANAGERS, DOCUMENT_TEMPLATES } from '../src/data/company-content';
import { APARTMENT_PLAN_TYPES, FLOOR_LAYOUTS } from '../src/data/floor-layouts';
import { NEWS } from '../src/data/news-content';
import { OFFERS } from '../src/data/offers-content';
import { PROJECTS } from '../src/data/projects-content';
import {
  renderApartmentPlan,
  renderDocumentPreview,
  renderFacade,
  renderFloorPlan,
  renderMasterplan,
  renderOgImage,
  renderPortrait,
} from './lib/drawings';
import { renderScene } from './lib/scenes';

const ROOT = path.resolve(import.meta.dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');

let written = 0;

async function write(relativeUrl: string, content: string): Promise<void> {
  const target = path.join(PUBLIC_DIR, relativeUrl.replace(/^\//, ''));
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, content, 'utf8');
  written += 1;
}

/** Мінімальний валідний PDF — placeholder замість чужих документів. */
function placeholderPdf(title: string, subtitle: string): string {
  const escape = (value: string) => value.replace(/([\\()])/g, '\\$1');
  const stream = [
    'BT /F1 18 Tf 60 760 Td (ORIEL Development) Tj ET',
    `BT /F1 13 Tf 60 730 Td (${escape(title)}) Tj ET`,
    `BT /F1 10 Tf 60 706 Td (${escape(subtitle)}) Tj ET`,
    'BT /F1 9 Tf 60 74 Td (Demo document. Not a legal instrument.) Tj ET',
    '0.6 w 60 694 m 535 694 l S',
  ].join('\n');

  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];

  objects.forEach((body, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`;
  });

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return pdf;
}

async function generateProjects(): Promise<void> {
  for (const project of PROJECTS) {
    // Hero, картка, генплан, OG
    await write(
      assetPaths.projectHero(project.slug),
      renderScene(
        project.slug === 'riva'
          ? 'facade-water'
          : project.slug === 'corte'
            ? 'facade-brick'
            : 'facade-corner',
        project.palette,
        `${project.slug}-hero`,
        2400,
        1350,
      ),
    );

    await write(
      assetPaths.projectCard(project.slug),
      renderScene('facade-day', project.palette, `${project.slug}-card`, 1200, 1500),
    );

    await write(assetPaths.projectMasterplan(project.slug), renderMasterplan(project));

    await write(
      assetPaths.projectOg(project.slug),
      renderOgImage(project.name, project.tagline, project.palette),
    );

    // Галерея
    for (const [index, item] of project.gallery.entries()) {
      await write(
        assetPaths.projectGallery(project.slug, index + 1, item.scene),
        renderScene(item.scene, project.palette, `${project.slug}-g${index}`, 1600, 1067),
      );
    }

    // Фасади
    for (const building of project.buildings) {
      await write(
        assetPaths.buildingFacade(project.slug, building.code),
        renderFacade(project, building),
      );
    }

    // Хід будівництва: 12 кадрів на комплекс, перевикористовуються між оновленнями
    const constructionScenes = [
      'facade-day',
      'facade-corner',
      'path',
      'plaza',
      'facade-day',
      'garden',
      'facade-corner',
      'park',
      'facade-day',
      'path',
      'plaza',
      'facade-corner',
    ];

    for (const [index, scene] of constructionScenes.entries()) {
      await write(
        assetPaths.construction(project.slug, index + 1),
        renderScene(scene, project.palette, `${project.slug}-c${index}`, 1600, 1067),
      );
    }

    // Документи: превʼю та PDF
    for (const [index, template] of DOCUMENT_TEMPLATES.entries()) {
      await write(
        assetPaths.documentPreview(project.slug, index + 1),
        renderDocumentPreview(`${template.title} · ${project.name}`, `${project.slug}-${index}`),
      );

      await write(
        assetPaths.documentFile(project.slug, index + 1),
        placeholderPdf(template.title, `${project.name} — ${project.district}`),
      );
    }

    // Комерційні приміщення
    for (const unit of project.commercial) {
      await write(
        assetPaths.commercialImage(project.slug, unit.number),
        renderScene('entrance', project.palette, `${project.slug}-com-${unit.number}`, 1600, 1067),
      );

      await write(
        assetPaths.commercialPlan(project.slug, unit.number),
        renderApartmentPlan(`commercial-${unit.number}`, 2, unit.area, false),
      );
    }
  }
}

async function generatePlans(): Promise<void> {
  for (const layout of Object.values(FLOOR_LAYOUTS)) {
    await write(assetPaths.floorPlan(layout.id), renderFloorPlan(layout));
  }

  for (const type of APARTMENT_PLAN_TYPES) {
    await write(
      assetPaths.apartmentPlan(type.planType),
      renderApartmentPlan(type.planType, type.rooms, type.area, false),
    );
    await write(
      assetPaths.apartmentPlanFurnished(type.planType),
      renderApartmentPlan(type.planType, type.rooms, type.area, true),
    );
    await write(
      assetPaths.apartmentVisual(type.planType),
      renderScene('living', 'verde', `visual-${type.planType}`, 1600, 1067),
    );
  }
}

async function generateEditorial(): Promise<void> {
  for (const article of NEWS) {
    await write(
      assetPaths.news(article.slug),
      renderScene(article.scene, article.palette, `news-${article.slug}`, 1600, 1067),
    );
  }

  for (const offer of OFFERS) {
    await write(
      assetPaths.offer(offer.slug),
      renderScene(offer.scene, offer.palette, `offer-${offer.slug}`, 1600, 900),
    );
  }

  for (const manager of MANAGERS) {
    await write(assetPaths.manager(manager.slug), renderPortrait(manager.slug, manager.initials));
  }

  await write(
    assetPaths.ogDefault(),
    renderOgImage('ORIEL', 'Простір, у якому залишаються', 'verde'),
  );
}

async function main(): Promise<void> {
  const started = Date.now();

  await generateProjects();
  await generatePlans();
  await generateEditorial();

  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  console.info(`Згенеровано ${written} файлів за ${seconds} с`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
