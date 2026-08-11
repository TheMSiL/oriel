import { describe, expect, it } from 'vitest';

import { buildApartmentPublicId, buildCommercialPublicId, slugify } from '@/lib/utils/slug';

describe('slugify', () => {
  it('транслітерує українську кирилицю', () => {
    expect(slugify('Житловий комплекс ВЕРДЕ')).toBe('zhytlovyi-kompleks-verde');
    expect(slugify('Річковий Порт')).toBe('richkovyi-port');
  });

  it('прибирає апострофи та подвійні дефіси', () => {
    expect(slugify("П'ятий двір")).toBe('piatyi-dvir');
    expect(slugify('Ліпова  —  Алея')).toBe('lipova-aleia');
  });

  it('не лишає дефісів на краях', () => {
    expect(slugify('  Верде  ')).toBe('verde');
  });
});

describe('buildApartmentPublicId', () => {
  it('формує стабільний URL-ідентифікатор', () => {
    expect(
      buildApartmentPublicId({
        projectSlug: 'verde',
        buildingCode: 'B1',
        sectionCode: 'S2',
        floorNumber: 9,
        number: '04',
      }),
    ).toBe('verde-b1-s2-f09-04');
  });

  it('доповнює номер поверху нулем до двох знаків', () => {
    expect(
      buildApartmentPublicId({
        projectSlug: 'riva',
        buildingCode: 'B2',
        sectionCode: 'S1',
        floorNumber: 14,
        number: '113',
      }),
    ).toBe('riva-b2-s1-f14-113');
  });
});

describe('buildCommercialPublicId', () => {
  it('містить маркер комерції', () => {
    expect(
      buildCommercialPublicId({ projectSlug: 'solea', buildingCode: 'B1', number: '07' }),
    ).toBe('solea-b1-com-07');
  });
});
