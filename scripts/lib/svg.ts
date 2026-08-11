/**
 * Примітиви генератора зображень ORIEL.
 *
 * Усі візуали сайту — векторні сцени, побудовані з однієї палітри й однієї
 * світлової моделі. Це дає єдиний фотостиль без стокових фотографій
 * і без залежності від зовнішніх сервісів.
 */

export type Palette = {
  skyTop: string;
  skyBottom: string;
  haze: string;
  distant: string;
  volumeLight: string;
  volumeMid: string;
  volumeShade: string;
  glass: string;
  glassLit: string;
  accentMaterial: string;
  ground: string;
  groundAlt: string;
  foliageLight: string;
  foliageDeep: string;
  water: string;
  paving: string;
  interiorWall: string;
  interiorFloor: string;
  interiorSoft: string;
  ink: string;
};

const BASE: Palette = {
  skyTop: '#CBD3D8',
  skyBottom: '#EDE6DA',
  haze: '#E8E2D6',
  distant: '#C3BFB6',
  volumeLight: '#EDE6DA',
  volumeMid: '#DCD2C2',
  volumeShade: '#BFB4A2',
  glass: '#9FAAAC',
  glassLit: '#E7DFCF',
  accentMaterial: '#8A7350',
  ground: '#DAD3C6',
  groundAlt: '#CFC7B7',
  foliageLight: '#8B9B7A',
  foliageDeep: '#5B6B4E',
  water: '#8FA3A8',
  paving: '#D5CEC1',
  interiorWall: '#EFE9DE',
  interiorFloor: '#D8CDBA',
  interiorSoft: '#C9BCA6',
  ink: '#26251F',
};

export const PALETTES: Record<string, Palette> = {
  verde: {
    ...BASE,
    volumeLight: '#F0EADF',
    volumeMid: '#DFD6C7',
    volumeShade: '#C0B6A4',
    foliageLight: '#93A47F',
    foliageDeep: '#586849',
    accentMaterial: '#8B7A55',
  },
  solea: {
    ...BASE,
    skyTop: '#D6D5CE',
    skyBottom: '#F2E7D3',
    volumeLight: '#EFE2CB',
    volumeMid: '#E0CFB2',
    volumeShade: '#C2AC8A',
    accentMaterial: '#A8814D',
    foliageLight: '#9BA47D',
    foliageDeep: '#636B4A',
  },
  corte: {
    ...BASE,
    skyTop: '#C2C6C7',
    skyBottom: '#E6DED2',
    volumeLight: '#8E6552',
    volumeMid: '#74503F',
    volumeShade: '#553A2D',
    glass: '#8D9698',
    accentMaterial: '#9A7A46',
    foliageLight: '#8A9A76',
    foliageDeep: '#4F5E43',
  },
  riva: {
    ...BASE,
    skyTop: '#C6CFD5',
    skyBottom: '#E9E4DA',
    volumeLight: '#E4DDD1',
    volumeMid: '#CBB9A6',
    volumeShade: '#9E8C7B',
    glass: '#93A3A9',
    water: '#84999F',
    accentMaterial: '#7C6B55',
    foliageLight: '#8DA084',
    foliageDeep: '#556550',
  },
};

export function getPalette(name: string): Palette {
  return PALETTES[name] ?? BASE;
}

/** Детермінований генератор — одна й та сама сцена завжди однакова. */
export function makeRandom(seed: string): () => number {
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  let state = hash >>> 0;

  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick<T>(random: () => number, items: readonly T[]): T {
  const item = items[Math.floor(random() * items.length)];
  return item ?? items[0]!;
}

export function range(random: () => number, min: number, max: number): number {
  return min + random() * (max - min);
}

export function intRange(random: () => number, min: number, max: number): number {
  return Math.floor(range(random, min, max + 1));
}

export function round(value: number, decimals = 1): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

/** Затемнює або освітлює HEX на задану частку. */
export function shade(hex: string, amount: number): string {
  const normalized = hex.replace('#', '');
  const num = Number.parseInt(normalized, 16);
  const r = (num >> 16) & 0xff;
  const g = (num >> 8) & 0xff;
  const b = num & 0xff;

  const apply = (channel: number) => {
    const value = amount >= 0 ? channel + (255 - channel) * amount : channel * (1 + amount);
    return Math.max(0, Math.min(255, Math.round(value)));
  };

  return `#${[apply(r), apply(g), apply(b)]
    .map((channel) => channel.toString(16).padStart(2, '0'))
    .join('')}`;
}

export function svgDocument(width: number, height: number, body: string, defs = ''): string {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img">`,
    defs ? `<defs>${defs}</defs>` : '',
    body,
    '</svg>',
  ]
    .filter(Boolean)
    .join('');
}

export function linearGradient(
  id: string,
  from: string,
  to: string,
  vertical = true,
  stops?: { offset: number; color: string; opacity?: number }[],
): string {
  const coords = vertical ? 'x1="0" y1="0" x2="0" y2="1"' : 'x1="0" y1="0" x2="1" y2="0";';
  const body = stops
    ? stops
        .map(
          (stop) =>
            `<stop offset="${stop.offset}" stop-color="${stop.color}"${
              stop.opacity === undefined ? '' : ` stop-opacity="${stop.opacity}"`
            }/>`,
        )
        .join('')
    : `<stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>`;

  return `<linearGradient id="${id}" ${coords}>${body}</linearGradient>`;
}

export function rect(
  x: number,
  y: number,
  width: number,
  height: number,
  fill: string,
  extra = '',
): string {
  return `<rect x="${round(x)}" y="${round(y)}" width="${round(width)}" height="${round(
    height,
  )}" fill="${fill}"${extra ? ` ${extra}` : ''}/>`;
}

/** Сітка вікон на площині фасаду. */
export function windowGrid(options: {
  x: number;
  y: number;
  width: number;
  height: number;
  columns: number;
  rows: number;
  glass: string;
  lit?: string;
  litRatio?: number;
  random: () => number;
  gapRatio?: number;
}): string {
  const {
    x,
    y,
    width,
    height,
    columns,
    rows,
    glass,
    lit,
    litRatio = 0,
    random,
    gapRatio = 0.34,
  } = options;

  if (columns <= 0 || rows <= 0) return '';

  const cellW = width / columns;
  const cellH = height / rows;
  const gapX = cellW * gapRatio;
  const gapY = cellH * gapRatio;
  const parts: string[] = [];

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const isLit = lit && random() < litRatio;
      parts.push(
        rect(
          x + column * cellW + gapX / 2,
          y + row * cellH + gapY / 2,
          cellW - gapX,
          cellH - gapY,
          isLit ? lit : glass,
          isLit ? '' : 'opacity="0.82"',
        ),
      );
    }
  }

  return parts.join('');
}

/** Дерево як пляма крони — без спроби в реалізм. */
export function tree(
  x: number,
  y: number,
  size: number,
  light: string,
  deep: string,
  random: () => number,
): string {
  const trunkW = Math.max(2, size * 0.07);
  const blobs: string[] = [
    `<rect x="${round(x - trunkW / 2)}" y="${round(y - size * 0.34)}" width="${round(
      trunkW,
    )}" height="${round(size * 0.36)}" fill="${deep}" opacity="0.55"/>`,
  ];

  const count = 3;
  for (let index = 0; index < count; index += 1) {
    const cx = x + range(random, -size * 0.22, size * 0.22);
    const cy = y - size * 0.52 + range(random, -size * 0.16, size * 0.16);
    const r = size * range(random, 0.24, 0.36);
    blobs.push(
      `<circle cx="${round(cx)}" cy="${round(cy)}" r="${round(r)}" fill="${
        index === 0 ? deep : light
      }" opacity="${index === 0 ? 0.9 : 0.82}"/>`,
    );
  }

  return blobs.join('');
}

/** Тепла зернистість і віньєтка — прибирають «плоскість» плаского вектора. */
export function atmosphere(width: number, height: number, tone: string, strength = 0.16): string {
  return [
    `<rect width="${width}" height="${height}" fill="url(#oriel-vignette)"/>`,
    `<rect width="${width}" height="${height}" fill="${tone}" opacity="${strength}" style="mix-blend-mode:multiply"/>`,
  ].join('');
}

export const ATMOSPHERE_DEFS = `<radialGradient id="oriel-vignette" cx="0.5" cy="0.42" r="0.78"><stop offset="0.55" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#3A2E22" stop-opacity="0.22"/></radialGradient>`;
