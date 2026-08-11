/**
 * Геометрія фасаду будинку.
 *
 * Один модуль для генератора SVG-підкладки і для інтерактивного overlay —
 * тому підсвітка поверху завжди точно збігається зі смугою на зображенні.
 */

export const FACADE = {
  width: 900,
  height: 1200,
  /** Бічні поля до краю viewBox */
  marginX: 70,
  /** Лінія землі */
  groundY: 1130,
  /** Верхня межа житлової частини (нижче — парапет/технічний рівень) */
  topY: 90,
  /** Висота цоколя */
  plinthHeight: 46,
} as const;

export const FACADE_VIEWBOX = `0 0 ${FACADE.width} ${FACADE.height}`;

export type Rect = { x: number; y: number; width: number; height: number };

/** Загальна пляма житлової частини фасаду. */
export function facadeBodyRect(): Rect {
  return {
    x: FACADE.marginX,
    y: FACADE.topY,
    width: FACADE.width - FACADE.marginX * 2,
    height: FACADE.groundY - FACADE.plinthHeight - FACADE.topY,
  };
}

/** Вертикальна смуга однієї секції. */
export function facadeSectionRect(sectionIndex: number, sectionsCount: number): Rect {
  const body = facadeBodyRect();
  const width = body.width / Math.max(1, sectionsCount);

  return { x: body.x + width * sectionIndex, y: body.y, width, height: body.height };
}

/**
 * Смуга поверху. Поверхи рахуються знизу вгору: 1 — найнижчий житловий.
 * Якщо передано секцію — смуга обмежується її шириною.
 */
export function facadeFloorRect(
  floorNumber: number,
  floorsCount: number,
  section?: { index: number; count: number },
): Rect {
  const body = section ? facadeSectionRect(section.index, section.count) : facadeBodyRect();
  const floorHeight = body.height / Math.max(1, floorsCount);
  const y = body.y + body.height - floorHeight * floorNumber;

  return { x: body.x, y, width: body.width, height: floorHeight };
}

/** Цоколь із вхідними групами. */
export function facadePlinthRect(): Rect {
  const body = facadeBodyRect();
  return {
    x: body.x,
    y: FACADE.groundY - FACADE.plinthHeight,
    width: body.width,
    height: FACADE.plinthHeight,
  };
}
