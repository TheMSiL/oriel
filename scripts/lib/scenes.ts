/**
 * Сцени: екстер'єр, ландшафт, інтер'єр.
 * Кожна сцена детермінована за `seed`, тому повторний запуск генератора
 * не змінює жодного зображення.
 *
 * Світлова модель одна на всі сцени: тепле денне світло згори-зліва,
 * холодніша тінь, м'який контровий ореол на горизонті.
 */

import {
  ATMOSPHERE_DEFS,
  atmosphere,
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
  windowGrid,
} from './svg';

export type SceneFamily = 'exterior' | 'landscape' | 'interior';

const INTERIOR_PREFIXES = ['lobby', 'corridor', 'living', 'kitchen', 'bedroom', 'terrace'];
const LANDSCAPE_PREFIXES = [
  'park',
  'path',
  'playground',
  'plaza',
  'garden',
  'sport',
  'promenade',
  'pier',
  'courtyard',
  'view',
];

export function sceneFamily(scene: string): SceneFamily {
  const base = scene.replace(/^evening-/, '');
  if (INTERIOR_PREFIXES.some((prefix) => base.startsWith(prefix))) return 'interior';
  if (LANDSCAPE_PREFIXES.some((prefix) => base.startsWith(prefix))) return 'landscape';
  return 'exterior';
}

function isEvening(scene: string): boolean {
  return scene.startsWith('evening');
}

/** М'яка тінь під об'ємом — прибирає відчуття наліпки. */
function groundShadow(cx: number, cy: number, rx: number, ry: number, opacity = 0.22): string {
  return `<ellipse cx="${round(cx)}" cy="${round(cy)}" rx="${round(rx)}" ry="${round(
    ry,
  )}" fill="#3A3226" opacity="${opacity}"/>`;
}

function skyDefs(scene: string, paletteName: string): { defs: string; evening: boolean } {
  const palette = getPalette(paletteName);
  const evening = isEvening(scene);

  const top = evening ? shade(palette.skyTop, -0.74) : palette.skyTop;
  const bottom = evening ? shade(palette.accentMaterial, -0.3) : palette.skyBottom;

  return {
    evening,
    defs: [
      linearGradient('sky', top, bottom, true, [
        { offset: 0, color: top },
        { offset: 0.55, color: evening ? shade(bottom, -0.24) : palette.haze },
        { offset: 1, color: evening ? shade(bottom, 0.12) : shade(palette.skyBottom, 0.06) },
      ]),
      linearGradient('ground', palette.ground, shade(palette.groundAlt, -0.16)),
      linearGradient(
        'waterGrad',
        shade(palette.water, evening ? -0.5 : 0.04),
        shade(palette.water, -0.34),
      ),
      // Світло згори на площині фасаду
      linearGradient('volumeLight', '#FFFFFF', '#000000', true, [
        { offset: 0, color: '#FFFFFF', opacity: evening ? 0.04 : 0.16 },
        { offset: 0.55, color: '#FFFFFF', opacity: 0 },
        { offset: 1, color: '#2B2419', opacity: evening ? 0.22 : 0.12 },
      ]),
      ATMOSPHERE_DEFS,
    ].join(''),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Екстер'єр
// ─────────────────────────────────────────────────────────────────────────────

function exteriorScene(
  scene: string,
  paletteName: string,
  seed: string,
  width: number,
  height: number,
): string {
  const palette = getPalette(paletteName);
  const random = makeRandom(seed);
  const { defs, evening } = skyDefs(scene, paletteName);

  const portrait = height / width > 1.05;
  const horizon = height * (portrait ? range(random, 0.78, 0.84) : range(random, 0.66, 0.73));
  const parts: string[] = [rect(0, 0, width, horizon + 2, 'url(#sky)')];

  // Контровий ореол над горизонтом
  parts.push(
    `<ellipse cx="${round(width * range(random, 0.3, 0.7))}" cy="${round(horizon)}" rx="${round(
      width * 0.55,
    )}" ry="${round(height * 0.18)}" fill="${
      evening ? '#C9884A' : '#FFFFFF'
    }" opacity="${evening ? 0.16 : 0.22}"/>`,
  );

  // Далекий силует міста
  const distantCount = intRange(random, 5, 8);
  for (let index = 0; index < distantCount; index += 1) {
    const w = width * range(random, 0.09, 0.19);
    const x = (width / distantCount) * index + range(random, -30, 30);
    const h = height * range(random, 0.08, 0.2);
    parts.push(
      rect(
        x,
        horizon - h,
        w,
        h,
        evening ? shade(palette.distant, -0.62) : palette.distant,
        'opacity="0.34"',
      ),
    );
  }

  const isWater = scene.includes('water');
  const isBrick = scene.includes('brick');
  const cascade = scene.includes('cascade');
  const corner = scene.includes('corner');
  const entrance = scene.includes('entrance');

  const volumeCount = cascade ? 3 : entrance ? 1 : corner ? 2 : portrait ? 2 : 2;

  // Тіні на землі — під усі об'єми одразу, щоб лягали позаду
  const layout: { x: number; y: number; w: number; h: number }[] = [];
  let cursorX = width * (volumeCount === 1 ? 0.14 : portrait ? 0.02 : 0.05);

  for (let index = 0; index < volumeCount; index += 1) {
    const w =
      volumeCount === 1
        ? width * 0.72
        : width *
          range(random, portrait ? 0.4 : 0.26, portrait ? 0.52 : 0.38) *
          (cascade ? 1 - index * 0.08 : 1);

    const h = cascade
      ? height * (0.58 - index * 0.1)
      : height *
        range(random, portrait ? 0.5 : 0.34, portrait ? 0.68 : 0.56) *
        (index === 0 ? 1.08 : 0.9);

    layout.push({ x: cursorX, y: horizon - h, w, h });
    cursorX += w + width * range(random, 0.015, 0.05);
  }

  for (const volume of layout) {
    parts.push(
      groundShadow(
        volume.x + volume.w * 0.55,
        horizon + height * 0.012,
        volume.w * 0.62,
        height * 0.02,
      ),
    );
  }

  for (const volume of layout) {
    const { x, y, w, h } = volume;
    const light = isBrick ? palette.volumeMid : palette.volumeLight;
    const shadeColor = isBrick ? palette.volumeShade : palette.volumeMid;

    parts.push(rect(x, y, w, h, evening ? shade(light, -0.56) : light));
    // Бічна затінена площина
    parts.push(rect(x + w * 0.78, y, w * 0.22, h, evening ? shade(shadeColor, -0.62) : shadeColor));

    const rows = Math.max(4, Math.round(h / (height * (portrait ? 0.05 : 0.055))));
    const columns = Math.max(3, Math.round(w / (width * 0.045)));

    parts.push(
      windowGrid({
        x: x + w * 0.045,
        y: y + h * 0.07,
        width: w * 0.71,
        height: h * 0.86,
        columns,
        rows,
        glass: evening ? shade(palette.glass, -0.5) : palette.glass,
        lit: palette.glassLit,
        litRatio: evening ? 0.44 : 0.06,
        random,
      }),
    );

    // Міжповерхові тяги
    for (let row = 1; row < rows; row += 1) {
      parts.push(
        rect(
          x,
          y + (h * 0.86 * row) / rows + h * 0.07,
          w * 0.78,
          1.5,
          evening ? shade(palette.volumeShade, -0.4) : palette.volumeShade,
          'opacity="0.32"',
        ),
      );
    }

    // Парапет і цоколь із акцентного матеріалу
    parts.push(
      rect(
        x - w * 0.012,
        y - height * 0.008,
        w * 1.024,
        height * 0.008,
        evening ? shade(shadeColor, -0.5) : shade(shadeColor, -0.14),
      ),
      rect(
        x,
        horizon - h * 0.07,
        w,
        h * 0.07,
        evening ? shade(palette.accentMaterial, -0.5) : palette.accentMaterial,
        'opacity="0.8"',
      ),
    );

    // Вхідна група
    parts.push(
      rect(
        x + w * 0.3,
        horizon - h * 0.07,
        w * 0.16,
        h * 0.07,
        evening ? palette.glassLit : shade(palette.glass, -0.06),
        `opacity="${evening ? 0.9 : 0.75}"`,
      ),
    );

    // Загальне світло згори
    parts.push(
      `<rect x="${round(x)}" y="${round(y)}" width="${round(w)}" height="${round(h)}" fill="url(#volumeLight)"/>`,
    );
  }

  // Земля або вода
  if (isWater) {
    parts.push(rect(0, horizon, width, height - horizon, 'url(#waterGrad)'));
    // Відображення об'ємів
    for (const volume of layout) {
      parts.push(
        rect(
          volume.x,
          horizon,
          volume.w,
          Math.min(height - horizon, volume.h * 0.42),
          evening ? shade(palette.volumeLight, -0.62) : palette.volumeLight,
          'opacity="0.16"',
        ),
      );
    }
    for (let index = 0; index < 16; index += 1) {
      const y = horizon + range(random, 8, height - horizon - 8);
      parts.push(
        rect(
          range(random, 0, width * 0.8),
          y,
          range(random, 50, 240),
          2.5,
          '#FFFFFF',
          'opacity="0.18"',
        ),
      );
    }
  } else {
    parts.push(rect(0, horizon, width, height - horizon, 'url(#ground)'));
    parts.push(
      rect(0, horizon, width, height * 0.014, shade(palette.paving, -0.14), 'opacity="0.7"'),
    );
    // Смуга бруківки переднього плану
    parts.push(
      rect(
        0,
        height - (height - horizon) * 0.34,
        width,
        (height - horizon) * 0.34,
        shade(palette.paving, -0.05),
        'opacity="0.65"',
      ),
    );
  }

  // Озеленення переднього плану з тінями.
  // У водних сценах дерева ростуть на березі, а не «плавають» — тому їхня
  // основа тримається вище лінії води.
  const treeCount = intRange(random, 4, 7);
  for (let index = 0; index < treeCount; index += 1) {
    const x = range(random, width * 0.04, width * 0.96);
    const y = isWater
      ? horizon - range(random, 0, height * 0.008)
      : horizon + range(random, height * 0.012, (height - horizon) * 0.72);
    const size = range(random, height * 0.1, height * 0.2) * (isWater ? 0.72 : 1);
    parts.push(groundShadow(x + size * 0.12, y + 3, size * 0.34, size * 0.07, 0.18));
    parts.push(
      tree(
        x,
        y,
        size,
        evening ? shade(palette.foliageLight, -0.56) : palette.foliageLight,
        evening ? shade(palette.foliageDeep, -0.6) : palette.foliageDeep,
        random,
      ),
    );
  }

  parts.push(atmosphere(width, height, evening ? '#1D1A16' : '#6B5B43', evening ? 0.3 : 0.1));

  return svgDocument(width, height, parts.join(''), defs);
}

// ─────────────────────────────────────────────────────────────────────────────
// Ландшафт
// ─────────────────────────────────────────────────────────────────────────────

function landscapeScene(
  scene: string,
  paletteName: string,
  seed: string,
  width: number,
  height: number,
): string {
  const palette = getPalette(paletteName);
  const random = makeRandom(seed);
  const { defs, evening } = skyDefs(scene, paletteName);
  const aerial = scene.includes('aerial');

  const horizon = aerial ? height * 0.2 : height * range(random, 0.36, 0.46);
  const parts: string[] = [rect(0, 0, width, horizon + 2, 'url(#sky)')];

  parts.push(
    `<ellipse cx="${round(width * 0.5)}" cy="${round(horizon)}" rx="${round(width * 0.6)}" ry="${round(
      height * 0.14,
    )}" fill="${evening ? '#C9884A' : '#FFFFFF'}" opacity="${evening ? 0.14 : 0.2}"/>`,
  );

  // Забудова на горизонті
  const blocks = intRange(random, 6, 10);
  for (let index = 0; index < blocks; index += 1) {
    const w = width * range(random, 0.06, 0.15);
    const h = height * range(random, 0.07, 0.2);
    const x = (width / blocks) * index + range(random, -18, 18);
    parts.push(
      rect(
        x,
        horizon - h,
        w,
        h,
        evening ? shade(palette.volumeMid, -0.62) : shade(palette.volumeMid, -0.04),
        'opacity="0.72"',
      ),
      windowGrid({
        x: x + w * 0.1,
        y: horizon - h * 0.9,
        width: w * 0.8,
        height: h * 0.78,
        columns: Math.max(2, Math.round(w / (width * 0.03))),
        rows: Math.max(3, Math.round(h / (height * 0.035))),
        glass: evening ? shade(palette.glass, -0.55) : shade(palette.glass, 0.1),
        lit: palette.glassLit,
        litRatio: evening ? 0.4 : 0.04,
        random,
        gapRatio: 0.45,
      }),
    );
  }

  parts.push(rect(0, horizon, width, height - horizon, 'url(#ground)'));

  const isWater = scene.includes('pier') || scene.includes('promenade') || scene.includes('river');

  if (isWater) {
    const waterTop = horizon + (height - horizon) * 0.38;
    parts.push(rect(0, waterTop, width, height - waterTop, 'url(#waterGrad)'));

    // Дерев'яний настил
    const deckTop = waterTop - height * 0.07;
    parts.push(rect(0, deckTop, width, height * 0.07, shade(palette.accentMaterial, 0.12)));
    for (let index = 0; index < 34; index += 1) {
      parts.push(
        rect(
          (width / 34) * index,
          deckTop,
          2,
          height * 0.07,
          shade(palette.accentMaterial, -0.28),
          'opacity="0.55"',
        ),
      );
    }
    parts.push(rect(0, deckTop, width, 3, shade(palette.accentMaterial, 0.3), 'opacity="0.7"'));

    // Палі та ліхтарі
    for (let index = 0; index < 5; index += 1) {
      const x = width * (0.1 + index * 0.2);
      parts.push(
        rect(
          x,
          deckTop - height * 0.14,
          4,
          height * 0.14,
          shade(palette.ink, 0.32),
          'opacity="0.8"',
        ),
        `<circle cx="${round(x + 2)}" cy="${round(deckTop - height * 0.15)}" r="7" fill="${
          evening ? '#F0C784' : shade(palette.ink, 0.45)
        }" opacity="${evening ? 0.95 : 0.75}"/>`,
      );
    }

    for (let index = 0; index < 20; index += 1) {
      const y = waterTop + range(random, 6, height - waterTop - 6);
      parts.push(
        rect(
          range(random, 0, width * 0.85),
          y,
          range(random, 50, 260),
          2.5,
          '#FFFFFF',
          'opacity="0.16"',
        ),
      );
    }
  } else {
    // Газон
    const lawnTop = horizon + (height - horizon) * 0.06;
    parts.push(
      rect(
        0,
        lawnTop,
        width,
        height - lawnTop,
        evening ? shade(palette.foliageDeep, -0.48) : shade(palette.foliageLight, 0.14),
        'opacity="0.72"',
      ),
    );

    // Доріжка з видимою кромкою
    const pathY = horizon + (height - horizon) * range(random, 0.46, 0.58);
    const pathPath = `M0 ${round(pathY + height * 0.14)} C ${round(width * 0.3)} ${round(
      pathY - height * 0.04,
    )}, ${round(width * 0.62)} ${round(pathY + height * 0.1)}, ${width} ${round(
      pathY - height * 0.02,
    )} L ${width} ${round(pathY + height * 0.13)} C ${round(width * 0.62)} ${round(
      pathY + height * 0.25,
    )}, ${round(width * 0.3)} ${round(pathY + height * 0.11)}, 0 ${round(pathY + height * 0.32)} Z`;

    parts.push(
      `<path d="${pathPath}" fill="${evening ? shade(palette.paving, -0.5) : shade(palette.paving, 0.08)}"/>`,
      `<path d="${pathPath}" fill="none" stroke="${shade(palette.paving, -0.28)}" stroke-width="2" opacity="0.5"/>`,
    );

    // Лавки вздовж доріжки
    for (let index = 0; index < 3; index += 1) {
      const x = width * (0.18 + index * 0.3);
      const y = pathY + height * 0.02;
      parts.push(
        groundShadow(x + 22, y + 12, 34, 6, 0.16),
        rect(x, y, 46, 6, shade(palette.accentMaterial, -0.05)),
        rect(x + 4, y + 6, 5, 10, shade(palette.ink, 0.4), 'opacity="0.6"'),
        rect(x + 37, y + 6, 5, 10, shade(palette.ink, 0.4), 'opacity="0.6"'),
      );
    }
  }

  if (scene.includes('courtyard')) {
    const inset = width * 0.08;
    parts.push(
      rect(0, 0, inset, height, evening ? shade(palette.volumeMid, -0.62) : palette.volumeMid),
      rect(
        width - inset,
        0,
        inset,
        height,
        evening ? shade(palette.volumeMid, -0.62) : palette.volumeMid,
      ),
      rect(0, 0, inset, height, 'url(#volumeLight)'),
      rect(width - inset, 0, inset, height, 'url(#volumeLight)'),
    );
  }

  if (scene.includes('playground') || scene.includes('sport')) {
    for (let index = 0; index < 5; index += 1) {
      const x = width * (0.2 + index * 0.14);
      const y = horizon + (height - horizon) * range(random, 0.5, 0.72);
      parts.push(
        groundShadow(x, y + 6, 20, 5, 0.14),
        `<circle cx="${round(x)}" cy="${round(y)}" r="${round(range(random, 10, 20))}" fill="${shade(
          palette.accentMaterial,
          0.2,
        )}" opacity="0.85"/>`,
      );
    }
  }

  // Дерева ростуть лише на землі: у сценах із водою вони не заходять за настил.
  const greenBottom = isWater ? horizon + (height - horizon) * 0.3 : height;
  const treeCount = aerial ? 22 : intRange(random, 7, 12);

  for (let index = 0; index < treeCount; index += 1) {
    const x = range(random, width * 0.02, width * 0.98);
    const y =
      horizon + range(random, (greenBottom - horizon) * 0.1, (greenBottom - horizon) * 0.98);
    const size = range(random, height * 0.09, height * 0.24) * (aerial ? 0.45 : isWater ? 0.7 : 1);
    parts.push(groundShadow(x + size * 0.14, y + 4, size * 0.32, size * 0.07, 0.16));
    parts.push(
      tree(
        x,
        y,
        size,
        evening ? shade(palette.foliageLight, -0.56) : palette.foliageLight,
        evening ? shade(palette.foliageDeep, -0.6) : palette.foliageDeep,
        random,
      ),
    );
  }

  parts.push(atmosphere(width, height, evening ? '#1D1A16' : '#5F5540', evening ? 0.32 : 0.09));

  return svgDocument(width, height, parts.join(''), defs);
}

// ─────────────────────────────────────────────────────────────────────────────
// Інтер'єр
// ─────────────────────────────────────────────────────────────────────────────

function interiorScene(
  scene: string,
  paletteName: string,
  seed: string,
  width: number,
  height: number,
): string {
  const palette = getPalette(paletteName);
  const random = makeRandom(seed);
  const evening = isEvening(scene);
  const tall = scene.includes('tall') || scene.includes('duplex');

  const wallTop = evening ? shade(palette.interiorWall, -0.58) : palette.interiorWall;
  const wallBottom = evening
    ? shade(palette.interiorWall, -0.7)
    : shade(palette.interiorWall, -0.16);
  const floorTone = evening ? shade(palette.interiorFloor, -0.52) : palette.interiorFloor;

  const defs = [
    linearGradient('wall', wallTop, wallBottom),
    linearGradient('floorGrad', shade(floorTone, -0.2), floorTone),
    // Вид у вікні: небо → далека забудова → зелень
    linearGradient(
      'viewSky',
      shade(palette.skyTop, evening ? -0.5 : 0.1),
      palette.skyBottom,
      true,
      [
        { offset: 0, color: evening ? shade(palette.skyTop, -0.55) : shade(palette.skyTop, 0.12) },
        { offset: 0.72, color: evening ? shade(palette.accentMaterial, -0.3) : palette.haze },
        { offset: 1, color: evening ? shade(palette.foliageDeep, -0.5) : palette.foliageLight },
      ],
    ),
    linearGradient('lightSpill', '#FFFFFF', '#FFFFFF', true, [
      { offset: 0, color: '#FFFFFF', opacity: evening ? 0.12 : 0.3 },
      { offset: 1, color: '#FFFFFF', opacity: 0 },
    ]),
    ATMOSPHERE_DEFS,
  ].join('');

  const ceilingH = height * 0.055;
  const floorY = height * (tall ? 0.8 : 0.72);

  const parts: string[] = [
    rect(0, 0, width, floorY, 'url(#wall)'),
    rect(0, floorY, width, height - floorY, 'url(#floorGrad)'),
  ];

  // Вікно з реальним видом
  const windowW = width * (tall ? 0.46 : 0.4);
  const windowX = width * range(random, 0.46, 0.54) - windowW * 0.2;
  const windowTop = ceilingH + height * (tall ? 0.02 : 0.09);
  const windowH = floorY - windowTop - height * (tall ? 0.015 : 0.05);

  parts.push(rect(windowX, windowTop, windowW, windowH, 'url(#viewSky)'));

  // Далекі об'єми та дерева у вікні
  const viewHorizon = windowTop + windowH * 0.66;
  for (let index = 0; index < 4; index += 1) {
    const w = windowW * range(random, 0.12, 0.26);
    const h = windowH * range(random, 0.14, 0.34);
    parts.push(
      rect(
        windowX + range(random, 0, windowW - w),
        viewHorizon - h,
        w,
        h,
        evening ? shade(palette.distant, -0.55) : palette.distant,
        'opacity="0.5"',
      ),
    );
  }
  for (let index = 0; index < 3; index += 1) {
    parts.push(
      tree(
        windowX + range(random, windowW * 0.1, windowW * 0.9),
        viewHorizon + windowH * range(random, 0.06, 0.28),
        windowH * range(random, 0.2, 0.34),
        evening ? shade(palette.foliageLight, -0.5) : palette.foliageLight,
        evening ? shade(palette.foliageDeep, -0.55) : palette.foliageDeep,
        random,
      ),
    );
  }

  // Імпости
  const mullions = tall ? 4 : 3;
  for (let index = 1; index < mullions; index += 1) {
    parts.push(
      rect(
        windowX + (windowW / mullions) * index - 2.5,
        windowTop,
        5,
        windowH,
        shade(palette.ink, 0.28),
        'opacity="0.85"',
      ),
    );
  }
  parts.push(
    rect(windowX - 6, windowTop - 6, windowW + 12, 7, shade(palette.ink, 0.3), 'opacity="0.85"'),
    rect(
      windowX - 6,
      windowTop + windowH - 1,
      windowW + 12,
      7,
      shade(palette.ink, 0.3),
      'opacity="0.85"',
    ),
  );

  // Світлова пляма на підлозі
  parts.push(
    `<path d="M${round(windowX)} ${round(floorY)} L${round(windowX + windowW)} ${round(
      floorY,
    )} L${round(windowX + windowW * 1.4)} ${height} L${round(windowX - windowW * 0.34)} ${height} Z" fill="url(#lightSpill)"/>`,
  );

  // Плінтус
  parts.push(
    rect(
      0,
      floorY - height * 0.012,
      width,
      height * 0.012,
      shade(wallBottom, -0.18),
      'opacity="0.8"',
    ),
  );

  const soft = evening ? shade(palette.interiorSoft, -0.5) : palette.interiorSoft;
  const softDark = shade(soft, -0.16);
  const wood = evening ? shade(palette.accentMaterial, -0.4) : palette.accentMaterial;

  // Килим
  if (scene.startsWith('living') || scene.startsWith('lobby')) {
    parts.push(
      rect(
        width * 0.04,
        floorY + height * 0.03,
        width * 0.46,
        height * 0.16,
        shade(soft, 0.08),
        'opacity="0.6"',
      ),
    );
  }

  if (scene.startsWith('living')) {
    // Диван
    parts.push(
      rect(width * 0.05, floorY - height * 0.13, width * 0.32, height * 0.13, soft),
      rect(width * 0.05, floorY - height * 0.2, width * 0.32, height * 0.075, shade(soft, 0.06)),
      rect(width * 0.05, floorY - height * 0.13, width * 0.05, height * 0.13, softDark),
      rect(width * 0.32, floorY - height * 0.13, width * 0.05, height * 0.13, softDark),
      // Журнальний столик
      rect(width * 0.16, floorY + height * 0.06, width * 0.15, height * 0.035, wood),
      // Торшер
      rect(
        width * 0.41,
        floorY - height * 0.26,
        4,
        height * 0.26,
        shade(palette.ink, 0.4),
        'opacity="0.8"',
      ),
      `<circle cx="${round(width * 0.415)}" cy="${round(floorY - height * 0.28)}" r="${round(
        height * 0.03,
      )}" fill="${evening ? '#F2D3A0' : shade(soft, 0.18)}"/>`,
      // Панель на стіні
      rect(
        width * 0.06,
        ceilingH + height * 0.06,
        width * 0.26,
        height * 0.22,
        wood,
        'opacity="0.35"',
      ),
    );
  } else if (scene.startsWith('kitchen')) {
    parts.push(
      // Нижні шафи
      rect(width * 0.04, floorY - height * 0.17, width * 0.34, height * 0.17, soft),
      rect(
        width * 0.04,
        floorY - height * 0.19,
        width * 0.34,
        height * 0.022,
        shade(palette.ink, 0.5),
      ),
      // Верхні шафи
      rect(width * 0.04, ceilingH + height * 0.05, width * 0.26, height * 0.14, shade(soft, 0.08)),
      // Острів
      rect(width * 0.2, floorY + height * 0.02, width * 0.3, height * 0.1, softDark),
      rect(
        width * 0.2,
        floorY + height * 0.015,
        width * 0.3,
        height * 0.016,
        shade(palette.ink, 0.5),
      ),
      // Стільці
      ...[0, 1, 2].map((index) =>
        rect(
          width * (0.24 + index * 0.09),
          floorY + height * 0.12,
          width * 0.05,
          height * 0.06,
          wood,
        ),
      ),
      // Витяжка
      rect(
        width * 0.14,
        ceilingH,
        width * 0.1,
        height * 0.06,
        shade(palette.ink, 0.55),
        'opacity="0.8"',
      ),
    );
  } else if (scene.startsWith('bedroom')) {
    parts.push(
      rect(width * 0.05, floorY - height * 0.04, width * 0.36, height * 0.16, soft),
      rect(width * 0.05, floorY - height * 0.16, width * 0.36, height * 0.12, shade(soft, 0.08)),
      rect(width * 0.05, floorY - height * 0.3, width * 0.36, height * 0.14, wood, 'opacity="0.4"'),
      rect(width * 0.43, floorY - height * 0.02, width * 0.07, height * 0.08, softDark),
      `<circle cx="${round(width * 0.465)}" cy="${round(floorY - height * 0.06)}" r="${round(
        height * 0.022,
      )}" fill="${evening ? '#F2D3A0' : shade(soft, 0.2)}"/>`,
    );
  } else if (scene.startsWith('lobby')) {
    // Пілони
    parts.push(
      rect(width * 0.03, ceilingH, width * 0.09, floorY - ceilingH, shade(wood, -0.08)),
      rect(width * 0.88, ceilingH, width * 0.09, floorY - ceilingH, shade(wood, -0.08)),
      // Стійка консьєржа
      rect(width * 0.16, floorY - height * 0.14, width * 0.2, height * 0.14, softDark),
      rect(
        width * 0.16,
        floorY - height * 0.155,
        width * 0.2,
        height * 0.018,
        shade(palette.ink, 0.5),
      ),
      // Крісла
      rect(width * 0.14, floorY + height * 0.04, width * 0.09, height * 0.08, soft),
      rect(width * 0.26, floorY + height * 0.04, width * 0.09, height * 0.08, soft),
    );
    if (scene.includes('fireplace')) {
      parts.push(
        rect(
          width * 0.14,
          floorY - height * 0.3,
          width * 0.2,
          height * 0.3,
          shade(palette.ink, 0.24),
        ),
        rect(
          width * 0.18,
          floorY - height * 0.2,
          width * 0.12,
          height * 0.11,
          '#C9762F',
          'opacity="0.9"',
        ),
        rect(width * 0.14, floorY - height * 0.32, width * 0.2, height * 0.025, wood),
      );
    }
    if (scene.includes('private')) {
      parts.push(
        rect(
          width * 0.14,
          ceilingH + height * 0.08,
          width * 0.2,
          height * 0.3,
          wood,
          'opacity="0.4"',
        ),
      );
    }
  } else if (scene.startsWith('corridor')) {
    for (let index = 0; index < 3; index += 1) {
      const x = width * (0.05 + index * 0.13);
      parts.push(
        rect(x, ceilingH + height * 0.08, width * 0.075, floorY - ceilingH - height * 0.08, wood),
        `<circle cx="${round(x + width * 0.065)}" cy="${round(floorY - height * 0.28)}" r="4" fill="${shade(
          palette.ink,
          0.5,
        )}"/>`,
      );
    }
    parts.push(
      rect(
        0,
        floorY + height * 0.04,
        width,
        height * 0.05,
        shade(palette.interiorFloor, -0.24),
        'opacity="0.5"',
      ),
    );
  } else if (scene.startsWith('terrace')) {
    parts.push(
      rect(0, floorY, width, height - floorY, wood),
      ...Array.from({ length: 20 }, (_, index) =>
        rect((width / 20) * index, floorY, 2, height - floorY, shade(wood, -0.3), 'opacity="0.5"'),
      ),
      rect(width * 0.06, floorY - height * 0.1, width * 0.2, height * 0.1, soft),
    );
  }

  // Стеля з підсвіткою
  parts.push(
    rect(0, 0, width, ceilingH, shade(palette.interiorWall, evening ? -0.66 : 0.05)),
    rect(
      0,
      ceilingH - 3,
      width,
      3,
      shade(palette.interiorWall, evening ? -0.4 : -0.1),
      'opacity="0.6"',
    ),
  );
  for (let index = 0; index < 4; index += 1) {
    parts.push(
      `<circle cx="${round(width * (0.14 + index * 0.24))}" cy="${round(ceilingH * 0.5)}" r="${round(
        ceilingH * 0.16,
      )}" fill="${evening ? '#F5DDB4' : '#FFFFFF'}" opacity="${evening ? 0.9 : 0.5}"/>`,
    );
  }

  parts.push(atmosphere(width, height, evening ? '#1B1813' : '#6B5B43', evening ? 0.24 : 0.08));

  return svgDocument(width, height, parts.join(''), defs);
}

export function renderScene(
  scene: string,
  paletteName: string,
  seed: string,
  width: number,
  height: number,
): string {
  switch (sceneFamily(scene)) {
    case 'interior':
      return interiorScene(scene, paletteName, seed, width, height);
    case 'landscape':
      return landscapeScene(scene, paletteName, seed, width, height);
    default:
      return exteriorScene(scene, paletteName, seed, width, height);
  }
}
