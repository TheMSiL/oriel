import { describe, expect, it } from 'vitest';

import {
  formatArea,
  formatDistance,
  formatPrice,
  formatPricePerSquareMeter,
  formatPriceShort,
  formatQuarter,
  formatPhone,
  formatRooms,
  formatRoomsCount,
  plural,
} from '@/lib/utils/format';

const NBSP = ' ';

describe('plural', () => {
  const forms: [string, string, string] = ['кімната', 'кімнати', 'кімнат'];

  it('обирає форму за українськими правилами', () => {
    expect(plural(1, forms)).toBe('кімната');
    expect(plural(2, forms)).toBe('кімнати');
    expect(plural(5, forms)).toBe('кімнат');
    expect(plural(11, forms)).toBe('кімнат');
    expect(plural(21, forms)).toBe('кімната');
    expect(plural(112, forms)).toBe('кімнат');
    expect(plural(0, forms)).toBe('кімнат');
  });
});

describe('formatPrice', () => {
  it('переводить копійки у гривні з розрядами', () => {
    expect(formatPrice(485_000_000)).toBe(`4${NBSP}850${NBSP}000${NBSP}₴`);
  });

  it('може повернути значення без валюти', () => {
    expect(formatPrice(485_000_000, { currency: false })).toBe(`4${NBSP}850${NBSP}000`);
  });

  it('приймає BigInt', () => {
    expect(formatPrice(485_000_000n)).toBe(`4${NBSP}850${NBSP}000${NBSP}₴`);
  });
});

describe('formatPriceShort', () => {
  it('стискає мільйони', () => {
    expect(formatPriceShort(485_000_000)).toBe(`4,85${NBSP}млн${NBSP}₴`);
    expect(formatPriceShort(1_250_000_000)).toBe(`12,5${NBSP}млн${NBSP}₴`);
  });

  it('стискає тисячі', () => {
    expect(formatPriceShort(85_000_000)).toBe(`850${NBSP}тис.${NBSP}₴`);
  });
});

describe('formatPricePerSquareMeter', () => {
  it('додає одиницю виміру', () => {
    expect(formatPricePerSquareMeter(7_085_000)).toBe(`70${NBSP}850${NBSP}₴/м²`);
  });
});

describe('formatArea', () => {
  it('використовує кому як роздільник і прибирає нульову десяту', () => {
    expect(formatArea(68.4)).toBe(`68,4${NBSP}м²`);
    expect(formatArea(70)).toBe(`70${NBSP}м²`);
    expect(formatArea(96.25)).toBe(`96,3${NBSP}м²`);
  });

  it('може повернути число без одиниці', () => {
    expect(formatArea(68.4, { unit: false })).toBe('68,4');
  });
});

describe('formatRooms', () => {
  it('нуль кімнат — це студія', () => {
    expect(formatRooms(0)).toBe('Студія');
    expect(formatRoomsCount(0)).toBe('Студія');
  });

  it('відмінює кількість кімнат', () => {
    expect(formatRooms(2)).toBe('2-кімнатна');
    expect(formatRoomsCount(1)).toBe(`1${NBSP}кімната`);
    expect(formatRoomsCount(3)).toBe(`3${NBSP}кімнати`);
    expect(formatRoomsCount(5)).toBe(`5${NBSP}кімнат`);
  });
});

describe('formatQuarter', () => {
  it('використовує римські цифри', () => {
    expect(formatQuarter(4, 2026)).toBe(`IV${NBSP}кв.${NBSP}2026`);
    expect(formatQuarter(1, 2027)).toBe(`I${NBSP}кв.${NBSP}2027`);
  });

  it('обмежує квартал діапазоном 1..4', () => {
    expect(formatQuarter(9, 2026)).toBe(`IV${NBSP}кв.${NBSP}2026`);
  });
});

describe('formatPhone', () => {
  it('форматує український номер', () => {
    expect(formatPhone('+380671234567')).toBe('+38 (067) 123-45-67');
  });

  it('повертає вхідне значення, якщо номер нестандартний', () => {
    expect(formatPhone('123')).toBe('123');
  });
});

describe('formatDistance', () => {
  it('перемикається на кілометри', () => {
    expect(formatDistance(400)).toBe(`400${NBSP}м`);
    expect(formatDistance(1200)).toBe(`1,2${NBSP}км`);
  });
});
