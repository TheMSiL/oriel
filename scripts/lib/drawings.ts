/**
 * Технічні креслення: генплан, фасад, план поверху, план квартири,
 * превʼю документа, портрет менеджера.
 *
 * Геометрія береться з тих самих модулів, що й інтерактивні overlay,
 * тому підкладка й активні зони завжди збігаються.
 */

import {
  FACADE,
  facadeBodyRect,
  facadeFloorRect,
  facadePlinthRect,
  facadeSectionRect,
} from '../../src/data/facade-geometry';
import { FLOOR_CORE, type FloorLayout } from '../../src/data/floor-layouts';
import type { BuildingContent, ProjectContent } from '../../src/data/projects-content';
import {
  getPalette,
  intRange,
  linearGradient,
  makeRandom,
  range,
  rect,
  round,
  shade,
  svgDocument,
  tree,
} from './svg';

const PLAN_INK = '#3A362D';
const PLAN_PAPER = '#F6F3EC';
const PLAN_WALL = '#2E2B24';
const PLAN_SOFT = '#DED7C7';

// ─────────────────────────────────────────────────────────────────────────────
// Генплан
// ─────────────────────────────────────────────────────────────────────────────

const FEATURE_STYLE: Record<string, { fill: string; opacity: number }> = {
  park: { fill: '#8FA37C', opacity: 0.92 },
  garden: { fill: '#9DAEA8', opacity: 0.85 },
  playground: { fill: '#C9A96A', opacity: 0.8 },
  sport: { fill: '#A8956F', opacity: 0.8 },
  parking: { fill: '#B6AE9F', opacity: 0.9 },
  commerce: { fill: '#C5B79C', opacity: 0.85 },
  lobby: { fill: '#B49A6C', opacity: 0.9 },
  water: { fill: '#8FA3A8', opacity: 1 },
  plaza: { fill: '#D2C9B6', opacity: 0.95 },
};

export function renderMasterplan(project: ProjectContent): string {
  const palette = getPalette(project.palette);
  const random = makeRandom(`masterplan-${project.slug}`);
  const width = 1600;
  const height = 1000;

  const defs = [
    linearGradient('mpGround', shade(palette.ground, 0.06), shade(palette.groundAlt, -0.08)),
    linearGradient('mpRoof', shade(palette.volumeLight, 0.04), shade(palette.volumeShade, -0.06)),
  ].join('');

  const parts: string[] = [rect(0, 0, width, height, 'url(#mpGround)')];

  // Ландшафтні зони
  for (const feature of project.masterplanFeatures) {
    const style = FEATURE_STYLE[feature.kind] ?? { fill: palette.paving, opacity: 0.8 };
    parts.push(
      `<polygon points="${feature.shapePoints}" fill="${style.fill}" opacity="${style.opacity}"/>`,
    );

    if (feature.kind === 'park' || feature.kind === 'garden') {
      const count = feature.kind === 'park' ? 26 : 12;
      const coords = feature.shapePoints.split(' ').map((pair) => {
        const [x, y] = pair.split(',').map(Number);
        return { x: x ?? 0, y: y ?? 0 };
      });
      const minX = Math.min(...coords.map((c) => c.x));
      const maxX = Math.max(...coords.map((c) => c.x));
      const minY = Math.min(...coords.map((c) => c.y));
      const maxY = Math.max(...coords.map((c) => c.y));

      for (let index = 0; index < count; index += 1) {
        parts.push(
          tree(
            range(random, minX + 20, maxX - 20),
            range(random, minY + 24, maxY - 10),
            range(random, 34, 62),
            palette.foliageLight,
            palette.foliageDeep,
            random,
          ),
        );
      }
    }

    if (feature.kind === 'water') {
      for (let index = 0; index < 20; index += 1) {
        parts.push(
          rect(
            range(random, 0, width * 0.85),
            range(random, 780, 980),
            range(random, 60, 260),
            3,
            '#FFFFFF',
            'opacity="0.14"',
          ),
        );
      }
    }
  }

  // Пішохідні маршрути
  parts.push(
    `<path d="M60 ${height * 0.5} C ${width * 0.28} ${height * 0.34}, ${width * 0.6} ${
      height * 0.68
    }, ${width - 60} ${height * 0.46}" fill="none" stroke="${shade(
      palette.paving,
      -0.08,
    )}" stroke-width="26" stroke-linecap="round" opacity="0.85"/>`,
  );

  // Будинки: тінь, покрівля, розрізи секцій
  for (const building of project.buildings) {
    parts.push(
      `<polygon points="${building.shapePoints}" fill="#2B2A22" opacity="0.18" transform="translate(10 16)" fill-rule="evenodd"/>`,
      `<polygon points="${building.shapePoints}" fill="url(#mpRoof)" stroke="${shade(
        palette.volumeShade,
        -0.2,
      )}" stroke-width="2" fill-rule="evenodd"/>`,
    );

    parts.push(
      `<text x="${building.labelX}" y="${building.labelY}" text-anchor="middle" dominant-baseline="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="34" letter-spacing="6" fill="${PLAN_INK}" opacity="0.55">${building.code}</text>`,
    );
  }

  // Рамка креслення
  parts.push(
    `<rect x="18" y="18" width="${width - 36}" height="${height - 36}" fill="none" stroke="${PLAN_INK}" stroke-width="1.5" opacity="0.16"/>`,
  );

  return svgDocument(width, height, parts.join(''), defs);
}

// ─────────────────────────────────────────────────────────────────────────────
// Фасад будинку
// ─────────────────────────────────────────────────────────────────────────────

export function renderFacade(project: ProjectContent, building: BuildingContent): string {
  const palette = getPalette(project.palette);
  const random = makeRandom(`facade-${project.slug}-${building.code}`);
  const body = facadeBodyRect();
  const plinth = facadePlinthRect();

  const defs = [
    linearGradient('fcSky', shade(palette.skyTop, 0.12), shade(palette.skyBottom, 0.06)),
    linearGradient('fcBody', shade(palette.volumeLight, 0.03), shade(palette.volumeMid, -0.04)),
  ].join('');

  const parts: string[] = [
    rect(0, 0, FACADE.width, FACADE.height, 'url(#fcSky)'),
    rect(
      0,
      FACADE.groundY,
      FACADE.width,
      FACADE.height - FACADE.groundY,
      shade(palette.ground, -0.06),
    ),
    rect(body.x, body.y, body.width, body.height, 'url(#fcBody)'),
  ];

  // Смуги поверхів і вікна
  for (let floor = 1; floor <= building.floorsCount; floor += 1) {
    const floorRect = facadeFloorRect(floor, building.floorsCount);

    parts.push(
      rect(
        floorRect.x,
        floorRect.y + floorRect.height - 2,
        floorRect.width,
        2,
        shade(palette.volumeShade, -0.15),
        'opacity="0.5"',
      ),
    );

    const windowsPerSection = 4;
    for (let section = 0; section < building.sectionsCount; section += 1) {
      const sectionRect = facadeSectionRect(section, building.sectionsCount);
      const cell = sectionRect.width / windowsPerSection;

      for (let index = 0; index < windowsPerSection; index += 1) {
        const w = cell * 0.56;
        const h = floorRect.height * 0.54;
        parts.push(
          rect(
            sectionRect.x + cell * index + (cell - w) / 2,
            floorRect.y + floorRect.height * 0.22,
            w,
            h,
            random() < 0.08 ? palette.glassLit : palette.glass,
            'opacity="0.85"',
          ),
        );
      }
    }
  }

  // Вертикальні шви між секціями
  for (let section = 1; section < building.sectionsCount; section += 1) {
    const sectionRect = facadeSectionRect(section, building.sectionsCount);
    parts.push(
      rect(
        sectionRect.x - 1.5,
        body.y,
        3,
        body.height,
        shade(palette.volumeShade, -0.25),
        'opacity="0.55"',
      ),
    );
  }

  // Цоколь і вхідні групи
  parts.push(
    rect(plinth.x, plinth.y, plinth.width, plinth.height, shade(palette.accentMaterial, -0.05)),
  );

  for (let section = 0; section < building.sectionsCount; section += 1) {
    const sectionRect = facadeSectionRect(section, building.sectionsCount);
    parts.push(
      rect(
        sectionRect.x + sectionRect.width / 2 - 26,
        plinth.y + 8,
        52,
        plinth.height - 8,
        shade(palette.glass, -0.1),
        'opacity="0.9"',
      ),
    );
  }

  // Парапет
  parts.push(rect(body.x - 8, body.y - 14, body.width + 16, 14, shade(palette.volumeShade, -0.1)));

  // Дерева переднього плану
  for (let index = 0; index < intRange(random, 2, 4); index += 1) {
    parts.push(
      tree(
        range(random, 40, FACADE.width - 40),
        FACADE.groundY + range(random, 10, 50),
        range(random, 110, 190),
        palette.foliageLight,
        palette.foliageDeep,
        random,
      ),
    );
  }

  return svgDocument(FACADE.width, FACADE.height, parts.join(''), defs);
}

// ─────────────────────────────────────────────────────────────────────────────
// План поверху
// ─────────────────────────────────────────────────────────────────────────────

export function renderFloorPlan(layout: FloorLayout): string {
  const width = 1200;
  const height = 900;
  const parts: string[] = [rect(0, 0, width, height, PLAN_PAPER)];

  // Модульна сітка креслення
  for (let x = 0; x <= width; x += 50) {
    parts.push(rect(x, 0, 0.5, height, PLAN_INK, 'opacity="0.07"'));
  }
  for (let y = 0; y <= height; y += 50) {
    parts.push(rect(0, y, width, 0.5, PLAN_INK, 'opacity="0.07"'));
  }

  // Плита поверху
  parts.push(`<rect x="100" y="120" width="1000" height="660" fill="#FFFFFF" opacity="0.6"/>`);

  // Квартири
  for (const slot of layout.slots) {
    parts.push(
      `<polygon points="${slot.shapePoints}" fill="${PLAN_SOFT}" opacity="0.55" stroke="${PLAN_WALL}" stroke-width="3"/>`,
    );

    // Внутрішні перегородки — умовні, залежать від кімнатності
    const coords = slot.shapePoints.split(' ').map((pair) => {
      const [x, y] = pair.split(',').map(Number);
      return { x: x ?? 0, y: y ?? 0 };
    });
    const minX = Math.min(...coords.map((c) => c.x));
    const maxX = Math.max(...coords.map((c) => c.x));
    const minY = Math.min(...coords.map((c) => c.y));
    const maxY = Math.max(...coords.map((c) => c.y));
    const partitions = Math.max(1, slot.rooms);

    for (let index = 1; index <= partitions; index += 1) {
      const x = minX + ((maxX - minX) / (partitions + 1)) * index;
      parts.push(
        rect(x, minY + (maxY - minY) * 0.42, 1.5, (maxY - minY) * 0.58, PLAN_WALL, 'opacity="0.5"'),
      );
    }
    parts.push(
      rect(minX, minY + (maxY - minY) * 0.42, maxX - minX, 1.5, PLAN_WALL, 'opacity="0.5"'),
    );

    parts.push(
      `<text x="${slot.labelX}" y="${slot.labelY - 8}" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="30" fill="${PLAN_INK}">${
        slot.rooms === 0 ? 'Студія' : `${slot.rooms}К`
      }</text>`,
      `<text x="${slot.labelX}" y="${slot.labelY + 26}" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="22" fill="${PLAN_INK}" opacity="0.6">${slot.area
        .toFixed(1)
        .replace('.', ',')} м²</text>`,
    );
  }

  // Ліфтовий вузол
  parts.push(
    `<polygon points="${FLOOR_CORE.shapePoints}" fill="#CFC7B6" stroke="${PLAN_WALL}" stroke-width="3"/>`,
    `<polygon points="${FLOOR_CORE.stairs}" fill="none" stroke="${PLAN_WALL}" stroke-width="1.5" opacity="0.7"/>`,
    `<polygon points="${FLOOR_CORE.lifts}" fill="#B9B0A0" stroke="${PLAN_WALL}" stroke-width="1.5"/>`,
  );

  // Сходові марші
  for (let index = 0; index < 6; index += 1) {
    parts.push(rect(524, 426 + index * 12, 92, 1.5, PLAN_WALL, 'opacity="0.55"'));
  }

  // Роза вітрів
  parts.push(
    `<g opacity="0.55"><circle cx="1110" cy="820" r="42" fill="none" stroke="${PLAN_INK}" stroke-width="1.5"/><path d="M1110 786 L1118 820 L1110 854 L1102 820 Z" fill="${PLAN_INK}"/><text x="1110" y="775" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="18" fill="${PLAN_INK}">Пн</text></g>`,
  );

  return svgDocument(width, height, parts.join(''));
}

// ─────────────────────────────────────────────────────────────────────────────
// План квартири
// ─────────────────────────────────────────────────────────────────────────────

type RoomBox = { x: number; y: number; width: number; height: number; label: string };

function partitionApartment(rooms: number): RoomBox[] {
  const outer = { x: 120, y: 120, width: 760, height: 760 };
  const boxes: RoomBox[] = [];

  if (rooms === 0) {
    boxes.push(
      { ...outer, width: outer.width * 0.62, label: 'Житлова зона' },
      {
        x: outer.x + outer.width * 0.62,
        y: outer.y,
        width: outer.width * 0.38,
        height: outer.height * 0.52,
        label: 'Кухня-ніша',
      },
      {
        x: outer.x + outer.width * 0.62,
        y: outer.y + outer.height * 0.52,
        width: outer.width * 0.38,
        height: outer.height * 0.28,
        label: 'Санвузол',
      },
      {
        x: outer.x + outer.width * 0.62,
        y: outer.y + outer.height * 0.8,
        width: outer.width * 0.38,
        height: outer.height * 0.2,
        label: 'Передпокій',
      },
    );
    return boxes;
  }

  const livingH = outer.height * (rooms >= 3 ? 0.46 : 0.56);
  boxes.push({
    x: outer.x,
    y: outer.y,
    width: outer.width * 0.58,
    height: livingH,
    label: 'Вітальня',
  });
  boxes.push({
    x: outer.x + outer.width * 0.58,
    y: outer.y,
    width: outer.width * 0.42,
    height: livingH,
    label: 'Кухня-їдальня',
  });

  // Однокімнатна = одна житлова кімната. Окремої спальні в ній немає,
  // інакше план суперечив би кімнатності в каталозі.
  const bedrooms = Math.max(0, rooms - 1);
  const bottomH = outer.height - livingH;

  if (bedrooms === 0) {
    boxes.push(
      {
        x: outer.x,
        y: outer.y + livingH,
        width: outer.width * 0.42,
        height: bottomH,
        label: 'Санвузол',
      },
      {
        x: outer.x + outer.width * 0.42,
        y: outer.y + livingH,
        width: outer.width * 0.32,
        height: bottomH,
        label: 'Передпокій',
      },
      {
        x: outer.x + outer.width * 0.74,
        y: outer.y + livingH,
        width: outer.width * 0.26,
        height: bottomH,
        label: 'Гардеробна',
      },
    );

    return boxes;
  }

  const bedroomW = outer.width * 0.66;
  const bedroomH = bottomH / bedrooms;

  for (let index = 0; index < bedrooms; index += 1) {
    boxes.push({
      x: outer.x,
      y: outer.y + livingH + bedroomH * index,
      width: bedroomW,
      height: bedroomH,
      label: bedrooms === 1 ? 'Спальня' : `Спальня ${index + 1}`,
    });
  }

  boxes.push({
    x: outer.x + bedroomW,
    y: outer.y + livingH,
    width: outer.width - bedroomW,
    height: bottomH * 0.52,
    label: 'Санвузол',
  });
  boxes.push({
    x: outer.x + bedroomW,
    y: outer.y + livingH + bottomH * 0.52,
    width: outer.width - bedroomW,
    height: bottomH * 0.48,
    label: 'Передпокій',
  });

  return boxes;
}

export function renderApartmentPlan(
  planType: string,
  rooms: number,
  area: number,
  furnished: boolean,
): string {
  const size = 1000;
  const random = makeRandom(`plan-${planType}-${furnished ? 'f' : 's'}`);
  const boxes = partitionApartment(rooms);
  const parts: string[] = [rect(0, 0, size, size, PLAN_PAPER)];

  for (let x = 0; x <= size; x += 40) {
    parts.push(rect(x, 0, 0.5, size, PLAN_INK, 'opacity="0.06"'));
  }
  for (let y = 0; y <= size; y += 40) {
    parts.push(rect(0, y, size, 0.5, PLAN_INK, 'opacity="0.06"'));
  }

  parts.push(rect(120, 120, 760, 760, '#FFFFFF', 'opacity="0.75"'));

  for (const box of boxes) {
    parts.push(
      rect(box.x, box.y, box.width, box.height, PLAN_SOFT, 'opacity="0.4"'),
      `<rect x="${round(box.x)}" y="${round(box.y)}" width="${round(box.width)}" height="${round(
        box.height,
      )}" fill="none" stroke="${PLAN_WALL}" stroke-width="2.5"/>`,
      `<text x="${round(box.x + box.width / 2)}" y="${round(
        box.y + box.height / 2,
      )}" text-anchor="middle" dominant-baseline="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="20" fill="${PLAN_INK}" opacity="0.7">${box.label}</text>`,
    );

    if (furnished) {
      const inset = Math.min(box.width, box.height) * 0.16;
      if (box.label.startsWith('Спальня')) {
        parts.push(
          rect(
            box.x + inset,
            box.y + inset,
            box.width * 0.42,
            box.height * 0.5,
            '#B9AD97',
            'opacity="0.85"',
          ),
        );
      } else if (box.label.startsWith('Вітальня') || box.label.startsWith('Житлова')) {
        parts.push(
          rect(
            box.x + inset,
            box.y + box.height - inset - box.height * 0.24,
            box.width * 0.52,
            box.height * 0.22,
            '#B9AD97',
            'opacity="0.85"',
          ),
          `<circle cx="${round(box.x + box.width * 0.72)}" cy="${round(
            box.y + box.height * 0.5,
          )}" r="${round(Math.min(box.width, box.height) * 0.12)}" fill="#C7BCA6" opacity="0.8"/>`,
        );
      } else if (box.label.startsWith('Кухня')) {
        parts.push(
          rect(
            box.x + inset * 0.5,
            box.y + inset * 0.5,
            box.width - inset,
            box.height * 0.2,
            '#A79B85',
            'opacity="0.9"',
          ),
          rect(
            box.x + box.width * 0.3,
            box.y + box.height * 0.5,
            box.width * 0.4,
            box.height * 0.22,
            '#C7BCA6',
            'opacity="0.85"',
          ),
        );
      } else if (box.label === 'Санвузол') {
        parts.push(
          rect(
            box.x + inset * 0.6,
            box.y + inset * 0.6,
            box.width * 0.42,
            box.height * 0.3,
            '#CBC3B2',
          ),
          `<circle cx="${round(box.x + box.width * 0.7)}" cy="${round(
            box.y + box.height * 0.72,
          )}" r="${round(Math.min(box.width, box.height) * 0.1)}" fill="#CBC3B2"/>`,
        );
      }
    }
  }

  // Вікна на зовнішніх стінах
  const openings = intRange(random, 3, 5);
  for (let index = 0; index < openings; index += 1) {
    const x = 160 + ((760 - 80) / openings) * index;
    parts.push(rect(x, 114, 90, 12, '#FFFFFF'), rect(x, 114, 90, 12, PLAN_WALL, 'opacity="0.25"'));
  }

  // Штамп креслення
  parts.push(
    `<rect x="120" y="900" width="760" height="60" fill="none" stroke="${PLAN_INK}" stroke-width="1.5" opacity="0.35"/>`,
    `<text x="146" y="938" font-family="Segoe UI, system-ui, sans-serif" font-size="24" fill="${PLAN_INK}" opacity="0.75">${
      rooms === 0 ? 'Студія' : `${rooms}-кімнатна`
    } · ${area.toFixed(1).replace('.', ',')} м²</text>`,
    `<text x="854" y="938" text-anchor="end" font-family="Segoe UI, system-ui, sans-serif" font-size="20" letter-spacing="4" fill="${PLAN_INK}" opacity="0.5">${
      furnished ? 'З МЕБЛЯМИ' : 'ОБМІРНИЙ ПЛАН'
    }</text>`,
  );

  return svgDocument(size, size, parts.join(''));
}

// ─────────────────────────────────────────────────────────────────────────────
// Превʼю документа
// ─────────────────────────────────────────────────────────────────────────────

export function renderDocumentPreview(title: string, seed: string): string {
  const width = 600;
  const height = 840;
  const random = makeRandom(`doc-${seed}`);
  const parts: string[] = [
    rect(0, 0, width, height, '#FFFFFF'),
    rect(0, 0, width, height, PLAN_INK, 'opacity="0.03"'),
    rect(48, 60, 240, 10, PLAN_INK, 'opacity="0.65"'),
    rect(48, 84, 150, 6, PLAN_INK, 'opacity="0.35"'),
  ];

  let y = 150;
  while (y < height - 160) {
    const lineWidth = range(random, 200, width - 96);
    parts.push(rect(48, y, lineWidth, 5, PLAN_INK, 'opacity="0.22"'));
    y += 22;
    if (random() < 0.12) y += 18;
  }

  parts.push(
    `<rect x="${width - 190}" y="${height - 190}" width="140" height="140" fill="none" stroke="${PLAN_INK}" stroke-width="2" opacity="0.28" rx="70"/>`,
    `<text x="${width - 120}" y="${height - 114}" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="14" letter-spacing="3" fill="${PLAN_INK}" opacity="0.4">ORIEL</text>`,
    `<text x="48" y="${height - 60}" font-family="Segoe UI, system-ui, sans-serif" font-size="15" fill="${PLAN_INK}" opacity="0.55">${title.slice(0, 52)}</text>`,
    `<rect x="0" y="0" width="${width}" height="${height}" fill="none" stroke="${PLAN_INK}" stroke-width="2" opacity="0.12"/>`,
  );

  return svgDocument(width, height, parts.join(''));
}

// ─────────────────────────────────────────────────────────────────────────────
// Портрет менеджера
// ─────────────────────────────────────────────────────────────────────────────

export function renderPortrait(seed: string, initials: string): string {
  const width = 600;
  const height = 750;
  const random = makeRandom(`portrait-${seed}`);
  const tones = ['#D7CDBC', '#CFC4B0', '#DED5C4', '#C9BFAC'];
  const background = tones[Math.floor(random() * tones.length)] ?? tones[0]!;

  const defs = linearGradient('portraitBg', shade(background, 0.08), shade(background, -0.12));

  const parts: string[] = [
    rect(0, 0, width, height, 'url(#portraitBg)'),
    // Силует
    `<circle cx="${width / 2}" cy="${height * 0.38}" r="${height * 0.15}" fill="${shade(
      background,
      -0.22,
    )}"/>`,
    `<path d="M${width * 0.18} ${height} C ${width * 0.2} ${height * 0.66}, ${width * 0.8} ${
      height * 0.66
    }, ${width * 0.82} ${height} Z" fill="${shade(background, -0.22)}"/>`,
    `<text x="${width / 2}" y="${height * 0.4}" text-anchor="middle" dominant-baseline="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="72" letter-spacing="6" fill="${shade(
      background,
      0.35,
    )}">${initials}</text>`,
  ];

  return svgDocument(width, height, parts.join(''), defs);
}

// ─────────────────────────────────────────────────────────────────────────────
// Open Graph
// ─────────────────────────────────────────────────────────────────────────────

export function renderOgImage(title: string, subtitle: string, paletteName: string): string {
  const palette = getPalette(paletteName);
  const width = 1200;
  const height = 630;

  const defs = linearGradient('ogBg', shade(palette.volumeShade, -0.55), shade(palette.ink, 0.06));

  const parts: string[] = [
    rect(0, 0, width, height, 'url(#ogBg)'),
    rect(0, height - 6, width, 6, palette.accentMaterial),
    `<text x="72" y="120" font-family="Segoe UI, system-ui, sans-serif" font-size="26" letter-spacing="12" fill="#F7F4EF" opacity="0.7">ORIEL</text>`,
    `<text x="72" y="330" font-family="Segoe UI, system-ui, sans-serif" font-size="82" fill="#F7F4EF">${title}</text>`,
    `<text x="72" y="400" font-family="Segoe UI, system-ui, sans-serif" font-size="30" fill="#F7F4EF" opacity="0.72">${subtitle}</text>`,
  ];

  return svgDocument(width, height, parts.join(''), defs);
}
