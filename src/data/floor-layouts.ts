/**
 * Типові планування поверху.
 *
 * Геометрія обчислюється з площ: ширина квартири в ряду пропорційна її площі,
 * тому план поверху завжди узгоджений із цифрами в каталозі.
 * Ці ж полігони використовує генератор SVG (`scripts/generate-assets.ts`),
 * отже підсвітка на плані точно збігається із зображенням.
 */

export const FLOOR_PLAN_VIEWBOX = '0 0 1200 900';

/** Межі плити поверху у координатах viewBox. */
const SLAB = { x0: 100, x1: 1100, yTop0: 120, yTop1: 420, yBottom0: 500, yBottom1: 780 } as const;

export type ApartmentView = 'park' | 'city' | 'river' | 'courtyard' | 'panoramic';

export type SlotSpec = {
  /** Порядковий індекс у межах поверху (1-based) */
  index: number;
  rooms: number;
  area: number;
  livingArea: number;
  kitchenArea: number;
  balconyArea?: number;
  terraceArea?: number;
  isDuplex?: boolean;
  view: ApartmentView;
  orientation: string;
  /** Ідентифікатор типового планування квартири (SVG) */
  planType: string;
};

export type LayoutSlot = SlotSpec & {
  shapePoints: string;
  /** Центроїд полігона — для підписів на плані */
  labelX: number;
  labelY: number;
};

export type FloorLayout = {
  id: string;
  label: string;
  slots: LayoutSlot[];
  apartmentsPerFloor: number;
};

type LayoutSpec = {
  id: string;
  label: string;
  top: Omit<SlotSpec, 'index'>[];
  bottom: Omit<SlotSpec, 'index'>[];
};

function allocateRow(
  specs: Omit<SlotSpec, 'index'>[],
  y0: number,
  y1: number,
  startIndex: number,
): LayoutSlot[] {
  const totalArea = specs.reduce((sum, spec) => sum + spec.area, 0);
  const totalWidth = SLAB.x1 - SLAB.x0;

  let cursor: number = SLAB.x0;

  return specs.map((spec, offset) => {
    const width =
      offset === specs.length - 1
        ? SLAB.x1 - cursor
        : Math.round((spec.area / totalArea) * totalWidth);

    const x0 = cursor;
    const x1 = cursor + width;
    cursor = x1;

    return {
      ...spec,
      index: startIndex + offset,
      shapePoints: `${x0},${y0} ${x1},${y0} ${x1},${y1} ${x0},${y1}`,
      labelX: Math.round((x0 + x1) / 2),
      labelY: Math.round((y0 + y1) / 2),
    };
  });
}

function buildLayout(spec: LayoutSpec): FloorLayout {
  const top = allocateRow(spec.top, SLAB.yTop0, SLAB.yTop1, 1);
  const bottom = allocateRow(spec.bottom, SLAB.yBottom0, SLAB.yBottom1, top.length + 1);
  const slots = [...top, ...bottom];

  return { id: spec.id, label: spec.label, slots, apartmentsPerFloor: slots.length };
}

/** Ядро поверху: ліфти та сходи. Малюється генератором і не є квартирою. */
export const FLOOR_CORE = {
  shapePoints: '520,420 760,420 760,500 520,500',
  stairs: '520,420 620,420 620,500 520,500',
  lifts: '640,428 750,428 750,492 640,492',
} as const;

const SPECS: LayoutSpec[] = [
  {
    id: 'verde-a',
    label: 'VERDE · 5 квартир на поверсі',
    top: [
      {
        rooms: 1,
        area: 44.6,
        livingArea: 18.2,
        kitchenArea: 12.4,
        balconyArea: 4.1,
        view: 'park',
        orientation: 'Пн-Зх',
        planType: 'one-a',
      },
      {
        rooms: 2,
        area: 68.4,
        livingArea: 31.6,
        kitchenArea: 15.8,
        balconyArea: 5.2,
        view: 'park',
        orientation: 'Пн',
        planType: 'two-a',
      },
      {
        rooms: 3,
        area: 96.2,
        livingArea: 48.4,
        kitchenArea: 18.6,
        balconyArea: 6.4,
        view: 'park',
        orientation: 'Пн-Сх',
        planType: 'three-a',
      },
    ],
    bottom: [
      {
        rooms: 2,
        area: 72.8,
        livingArea: 33.9,
        kitchenArea: 16.4,
        balconyArea: 5.6,
        view: 'courtyard',
        orientation: 'Пд-Зх',
        planType: 'two-b',
      },
      {
        rooms: 3,
        area: 104.5,
        livingArea: 52.1,
        kitchenArea: 19.8,
        terraceArea: 12.4,
        view: 'courtyard',
        orientation: 'Пд-Сх',
        planType: 'three-b',
      },
    ],
  },
  {
    id: 'verde-b',
    label: 'VERDE · 4 квартири на поверсі',
    top: [
      {
        rooms: 2,
        area: 64.2,
        livingArea: 29.8,
        kitchenArea: 14.9,
        balconyArea: 4.8,
        view: 'park',
        orientation: 'Пн-Зх',
        planType: 'two-a',
      },
      {
        rooms: 3,
        area: 92.7,
        livingArea: 46.2,
        kitchenArea: 18.1,
        balconyArea: 6.1,
        view: 'park',
        orientation: 'Пн-Сх',
        planType: 'three-a',
      },
    ],
    bottom: [
      {
        rooms: 1,
        area: 47.3,
        livingArea: 19.4,
        kitchenArea: 13.2,
        balconyArea: 4.4,
        view: 'courtyard',
        orientation: 'Пд-Зх',
        planType: 'one-b',
      },
      {
        rooms: 4,
        area: 128.6,
        livingArea: 68.3,
        kitchenArea: 22.4,
        terraceArea: 16.8,
        view: 'panoramic',
        orientation: 'Пд-Сх',
        planType: 'four-a',
      },
    ],
  },
  {
    id: 'solea-a',
    label: 'SOLEA · 6 квартир на поверсі',
    top: [
      {
        rooms: 0,
        area: 32.4,
        livingArea: 19.6,
        kitchenArea: 0,
        balconyArea: 3.4,
        view: 'city',
        orientation: 'Пн-Зх',
        planType: 'studio-a',
      },
      {
        rooms: 1,
        area: 42.8,
        livingArea: 17.6,
        kitchenArea: 11.9,
        balconyArea: 4.2,
        view: 'city',
        orientation: 'Пн',
        planType: 'one-a',
      },
      {
        rooms: 2,
        area: 66.1,
        livingArea: 30.4,
        kitchenArea: 15.2,
        balconyArea: 5.1,
        view: 'city',
        orientation: 'Пн-Сх',
        planType: 'two-a',
      },
    ],
    bottom: [
      {
        rooms: 1,
        area: 45.9,
        livingArea: 18.8,
        kitchenArea: 12.8,
        balconyArea: 4.6,
        view: 'courtyard',
        orientation: 'Пд-Зх',
        planType: 'one-b',
      },
      {
        rooms: 2,
        area: 71.3,
        livingArea: 32.7,
        kitchenArea: 16.1,
        terraceArea: 8.9,
        view: 'panoramic',
        orientation: 'Пд',
        planType: 'two-b',
      },
      {
        rooms: 3,
        area: 88.7,
        livingArea: 44.1,
        kitchenArea: 17.9,
        terraceArea: 11.2,
        view: 'panoramic',
        orientation: 'Пд-Сх',
        planType: 'three-a',
      },
    ],
  },
  {
    id: 'solea-b',
    label: 'SOLEA · 4 квартири на поверсі',
    top: [
      {
        rooms: 1,
        area: 46.2,
        livingArea: 19.1,
        kitchenArea: 12.9,
        balconyArea: 4.5,
        view: 'city',
        orientation: 'Пн-Зх',
        planType: 'one-a',
      },
      {
        rooms: 3,
        area: 94.8,
        livingArea: 47.3,
        kitchenArea: 18.4,
        balconyArea: 6.2,
        view: 'city',
        orientation: 'Пн-Сх',
        planType: 'three-b',
      },
    ],
    bottom: [
      {
        rooms: 2,
        area: 69.7,
        livingArea: 32.1,
        kitchenArea: 15.6,
        terraceArea: 9.4,
        view: 'panoramic',
        orientation: 'Пд-Зх',
        planType: 'two-b',
      },
      {
        rooms: 3,
        area: 101.4,
        livingArea: 50.8,
        kitchenArea: 19.2,
        terraceArea: 13.6,
        view: 'panoramic',
        orientation: 'Пд-Сх',
        planType: 'three-a',
      },
    ],
  },
  {
    id: 'corte-a',
    label: 'CORTE · 3 квартири на поверсі',
    top: [
      {
        rooms: 2,
        area: 82.6,
        livingArea: 38.4,
        kitchenArea: 18.9,
        balconyArea: 6.8,
        view: 'courtyard',
        orientation: 'Пн-Сх',
        planType: 'two-c',
      },
      {
        rooms: 3,
        area: 118.4,
        livingArea: 59.7,
        kitchenArea: 22.6,
        terraceArea: 14.2,
        view: 'courtyard',
        orientation: 'Пн-Зх',
        planType: 'three-c',
      },
    ],
    bottom: [
      {
        rooms: 4,
        area: 164.8,
        livingArea: 88.2,
        kitchenArea: 26.4,
        terraceArea: 22.6,
        isDuplex: true,
        view: 'panoramic',
        orientation: 'Пд',
        planType: 'four-a',
      },
    ],
  },
  {
    id: 'riva-a',
    label: 'RIVA · 5 квартир на поверсі',
    top: [
      {
        rooms: 1,
        area: 43.9,
        livingArea: 18.1,
        kitchenArea: 12.2,
        balconyArea: 4.3,
        view: 'city',
        orientation: 'Пн-Зх',
        planType: 'one-a',
      },
      {
        rooms: 2,
        area: 67.5,
        livingArea: 31.2,
        kitchenArea: 15.4,
        balconyArea: 5.4,
        view: 'city',
        orientation: 'Пн',
        planType: 'two-a',
      },
      {
        rooms: 2,
        area: 74.2,
        livingArea: 34.6,
        kitchenArea: 16.8,
        balconyArea: 5.9,
        view: 'river',
        orientation: 'Пн-Сх',
        planType: 'two-b',
      },
    ],
    bottom: [
      {
        rooms: 3,
        area: 98.6,
        livingArea: 49.4,
        kitchenArea: 18.8,
        terraceArea: 10.6,
        view: 'river',
        orientation: 'Пд-Сх',
        planType: 'three-a',
      },
      {
        rooms: 3,
        area: 112.3,
        livingArea: 56.8,
        kitchenArea: 20.4,
        terraceArea: 15.2,
        view: 'river',
        orientation: 'Пд',
        planType: 'three-b',
      },
    ],
  },
  {
    id: 'riva-b',
    label: 'RIVA · 4 квартири на поверсі',
    top: [
      {
        rooms: 0,
        area: 34.8,
        livingArea: 21.2,
        kitchenArea: 0,
        balconyArea: 3.8,
        view: 'city',
        orientation: 'Пн-Зх',
        planType: 'studio-a',
      },
      {
        rooms: 2,
        area: 70.4,
        livingArea: 32.6,
        kitchenArea: 15.9,
        balconyArea: 5.5,
        view: 'city',
        orientation: 'Пн-Сх',
        planType: 'two-a',
      },
    ],
    bottom: [
      {
        rooms: 2,
        area: 76.9,
        livingArea: 35.8,
        kitchenArea: 17.2,
        terraceArea: 9.8,
        view: 'river',
        orientation: 'Пд-Зх',
        planType: 'two-b',
      },
      {
        rooms: 4,
        area: 134.2,
        livingArea: 71.4,
        kitchenArea: 23.1,
        terraceArea: 18.4,
        isDuplex: true,
        view: 'river',
        orientation: 'Пд-Сх',
        planType: 'four-a',
      },
    ],
  },
];

export const FLOOR_LAYOUTS: Record<string, FloorLayout> = Object.fromEntries(
  SPECS.map((spec) => [spec.id, buildLayout(spec)]),
);

export function getFloorLayout(id: string): FloorLayout {
  const layout = FLOOR_LAYOUTS[id];
  if (!layout) throw new Error(`Невідоме планування поверху: ${id}`);
  return layout;
}

/** Усі унікальні типи квартирних планувань — для генератора зображень. */
export const APARTMENT_PLAN_TYPES = Array.from(
  new Map(
    SPECS.flatMap((spec) => [...spec.top, ...spec.bottom]).map((slot) => [
      slot.planType,
      { planType: slot.planType, rooms: slot.rooms, area: slot.area },
    ]),
  ).values(),
).sort((a, b) => a.planType.localeCompare(b.planType));
