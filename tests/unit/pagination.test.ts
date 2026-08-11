import { describe, expect, it } from 'vitest';

import { buildPageSequence } from '@/components/ui/pagination';

describe('buildPageSequence', () => {
  it('показує всі сторінки, поки їх мало', () => {
    expect(buildPageSequence(1, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it('додає розриви для великих наборів', () => {
    expect(buildPageSequence(9, 20)).toEqual([1, 'gap', 8, 9, 10, 'gap', 20]);
  });

  it('не додає розрив там, де сторінки суміжні', () => {
    expect(buildPageSequence(2, 12)).toEqual([1, 2, 3, 'gap', 12]);
  });

  it('коректно працює на останній сторінці', () => {
    expect(buildPageSequence(12, 12)).toEqual([1, 'gap', 11, 12]);
  });
});
