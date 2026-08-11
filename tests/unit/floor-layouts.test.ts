import { describe, expect, it } from 'vitest';

import { FLOOR_LAYOUTS, getFloorLayout } from '@/data/floor-layouts';

function polygonBounds(points: string) {
  const coords = points.split(' ').map((pair) => {
    const [x, y] = pair.split(',').map(Number);
    return { x: x ?? 0, y: y ?? 0 };
  });

  return {
    minX: Math.min(...coords.map((c) => c.x)),
    maxX: Math.max(...coords.map((c) => c.x)),
    minY: Math.min(...coords.map((c) => c.y)),
    maxY: Math.max(...coords.map((c) => c.y)),
  };
}

describe('планування поверхів', () => {
  const layouts = Object.values(FLOOR_LAYOUTS);

  it('усі планування визначені та мають квартири', () => {
    expect(layouts.length).toBeGreaterThanOrEqual(7);
    for (const layout of layouts) {
      expect(layout.slots.length).toBe(layout.apartmentsPerFloor);
      expect(layout.slots.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('індекси квартир на поверсі послідовні', () => {
    for (const layout of layouts) {
      const indexes = layout.slots.map((slot) => slot.index);
      expect(indexes).toEqual(indexes.map((_, position) => position + 1));
    }
  });

  it('полігони не виходять за межі плити поверху', () => {
    for (const layout of layouts) {
      for (const slot of layout.slots) {
        const bounds = polygonBounds(slot.shapePoints);
        expect(bounds.minX).toBeGreaterThanOrEqual(100);
        expect(bounds.maxX).toBeLessThanOrEqual(1100);
        expect(bounds.minY).toBeGreaterThanOrEqual(120);
        expect(bounds.maxY).toBeLessThanOrEqual(780);
      }
    }
  });

  it('квартири в одному ряду не перекриваються', () => {
    for (const layout of layouts) {
      const rows = new Map<number, { minX: number; maxX: number }[]>();

      for (const slot of layout.slots) {
        const bounds = polygonBounds(slot.shapePoints);
        const row = rows.get(bounds.minY) ?? [];
        row.push({ minX: bounds.minX, maxX: bounds.maxX });
        rows.set(bounds.minY, row);
      }

      for (const row of rows.values()) {
        const sorted = [...row].sort((a, b) => a.minX - b.minX);
        for (let i = 1; i < sorted.length; i += 1) {
          expect(sorted[i]!.minX).toBeGreaterThanOrEqual(sorted[i - 1]!.maxX);
        }
      }
    }
  });

  it('дані квартир внутрішньо узгоджені', () => {
    for (const layout of layouts) {
      for (const slot of layout.slots) {
        expect(slot.livingArea).toBeLessThan(slot.area);
        expect(slot.kitchenArea).toBeLessThan(slot.area);
        expect(slot.livingArea + slot.kitchenArea).toBeLessThan(slot.area);

        // Студія не має окремої кухні, решта — має
        if (slot.rooms === 0) expect(slot.kitchenArea).toBe(0);
        else expect(slot.kitchenArea).toBeGreaterThan(0);

        // Площа зростає з кімнатністю у розумних межах
        expect(slot.area).toBeGreaterThan(slot.rooms * 20);
        expect(slot.area).toBeLessThan(200);
      }
    }
  });

  it('getFloorLayout кидає зрозумілу помилку для невідомого id', () => {
    expect(() => getFloorLayout('невідоме')).toThrow(/Невідоме планування/);
  });
});
