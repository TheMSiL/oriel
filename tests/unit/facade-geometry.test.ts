import { describe, expect, it } from 'vitest';

import {
  FACADE,
  facadeBodyRect,
  facadeFloorRect,
  facadePlinthRect,
  facadeSectionRect,
} from '@/data/facade-geometry';

/**
 * Ця геометрія використовується одночасно генератором SVG-підкладки
 * і інтерактивним overlay. Якщо вона розсинхронізується, підсвітка поверху
 * ляже повз намальовану смугу — тому інваріанти зафіксовані тестами.
 */
describe('геометрія фасаду', () => {
  const body = facadeBodyRect();

  it('житлова частина не виходить за viewBox', () => {
    expect(body.x).toBeGreaterThanOrEqual(0);
    expect(body.x + body.width).toBeLessThanOrEqual(FACADE.width);
    expect(body.y).toBeGreaterThanOrEqual(0);
    expect(body.y + body.height).toBeLessThanOrEqual(FACADE.groundY);
  });

  it('секції рівні за шириною і покривають весь фасад без щілин', () => {
    for (const count of [1, 2, 3, 5]) {
      const rects = Array.from({ length: count }, (_, index) => facadeSectionRect(index, count));

      expect(rects[0]!.x).toBeCloseTo(body.x);
      expect(rects[count - 1]!.x + rects[count - 1]!.width).toBeCloseTo(body.x + body.width);

      for (let index = 1; index < count; index += 1) {
        expect(rects[index]!.x).toBeCloseTo(rects[index - 1]!.x + rects[index - 1]!.width);
        expect(rects[index]!.width).toBeCloseTo(rects[0]!.width);
      }
    }
  });

  it('поверхи йдуть знизу вгору й не перекриваються', () => {
    const floorsCount = 12;
    const rects = Array.from({ length: floorsCount }, (_, index) =>
      facadeFloorRect(index + 1, floorsCount),
    );

    // Перший поверх — найнижчий
    expect(rects[0]!.y).toBeGreaterThan(rects[floorsCount - 1]!.y);

    for (let index = 1; index < floorsCount; index += 1) {
      expect(rects[index]!.y + rects[index]!.height).toBeCloseTo(rects[index - 1]!.y);
      expect(rects[index]!.height).toBeCloseTo(rects[0]!.height);
    }
  });

  it('поверхи повністю заповнюють висоту житлової частини', () => {
    const floorsCount = 9;
    const first = facadeFloorRect(1, floorsCount);
    const last = facadeFloorRect(floorsCount, floorsCount);

    expect(last.y).toBeCloseTo(body.y);
    expect(first.y + first.height).toBeCloseTo(body.y + body.height);
  });

  it('смуга поверху в межах секції звужується до її ширини', () => {
    const full = facadeFloorRect(3, 10);
    const inSection = facadeFloorRect(3, 10, { index: 1, count: 3 });

    expect(inSection.width).toBeCloseTo(full.width / 3);
    expect(inSection.y).toBeCloseTo(full.y);
    expect(inSection.x).toBeCloseTo(facadeSectionRect(1, 3).x);
  });

  it('цоколь примикає до лінії землі й не перекриває поверхи', () => {
    const plinth = facadePlinthRect();

    expect(plinth.y + plinth.height).toBeCloseTo(FACADE.groundY);
    expect(plinth.y).toBeGreaterThanOrEqual(body.y + body.height);
  });

  it('коректно обробляє вироджені значення', () => {
    expect(() => facadeSectionRect(0, 0)).not.toThrow();
    expect(facadeFloorRect(1, 0).height).toBeGreaterThan(0);
  });
});
