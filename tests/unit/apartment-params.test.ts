import { describe, expect, it } from 'vitest';

import {
  DEFAULT_PER_PAGE,
  hasActiveFilters,
  parseApartmentSearchParams,
  serializeApartmentSearchParams,
} from '@/lib/search/apartment-params';

describe('parseApartmentSearchParams', () => {
  it('повертає безпечні значення для порожнього запиту', () => {
    const params = parseApartmentSearchParams({});

    expect(params.project).toEqual([]);
    expect(params.rooms).toEqual([]);
    expect(params.sort).toBe('price-asc');
    expect(params.page).toBe(1);
    expect(params.perPage).toBe(DEFAULT_PER_PAGE);
    expect(hasActiveFilters(params)).toBe(false);
  });

  it('розбирає список через кому і через повтор ключа', () => {
    expect(parseApartmentSearchParams({ rooms: '1,2' }).rooms).toEqual([1, 2]);
    expect(parseApartmentSearchParams({ rooms: ['1', '3'] }).rooms).toEqual([1, 3]);
  });

  it('прибирає дублікати та сортує кімнатність', () => {
    expect(parseApartmentSearchParams({ rooms: '3,1,3,2' }).rooms).toEqual([1, 2, 3]);
  });

  it('ігнорує сміття у числових полях', () => {
    const params = parseApartmentSearchParams({ rooms: 'abc,2', priceFrom: 'вісім' });
    expect(params.rooms).toEqual([2]);
    expect(params.priceFrom).toBeUndefined();
  });

  it('міняє межі місцями, якщо їх переплутали', () => {
    const params = parseApartmentSearchParams({ priceFrom: '9000000', priceTo: '3000000' });
    expect(params.priceFrom).toBe(3_000_000);
    expect(params.priceTo).toBe(9_000_000);
  });

  it('приймає лише відомі значення сортування та статусів', () => {
    expect(parseApartmentSearchParams({ sort: 'drop-table' }).sort).toBe('price-asc');
    expect(parseApartmentSearchParams({ status: 'available,hacked' }).status).toEqual([
      'AVAILABLE',
    ]);
  });

  it('нормалізує булеві прапорці', () => {
    expect(parseApartmentSearchParams({ balcony: '1' }).balcony).toBe(true);
    expect(parseApartmentSearchParams({ balcony: 'false' }).balcony).toBe(false);
    expect(parseApartmentSearchParams({ balcony: 'ага' }).balcony).toBeUndefined();
  });

  it('обмежує розмір сторінки', () => {
    expect(parseApartmentSearchParams({ perPage: '9999' }).perPage).toBe(48);
    expect(parseApartmentSearchParams({ page: '-3' }).page).toBe(1);
  });

  it('приводить код будинку до верхнього регістру, а slug — до нижнього', () => {
    const params = parseApartmentSearchParams({ building: 'b1,B2', project: 'VERDE' });
    expect(params.building).toEqual(['B1', 'B2']);
    expect(params.project).toEqual(['verde']);
  });
});

describe('serializeApartmentSearchParams', () => {
  it('не пише значення за замовчуванням', () => {
    expect(serializeApartmentSearchParams({ sort: 'price-asc', page: 1, perPage: 12 })).toBe('');
  });

  it('серіалізує списки через кому', () => {
    expect(serializeApartmentSearchParams({ rooms: [1, 2], project: ['verde'] })).toBe(
      'project=verde&rooms=1%2C2',
    );
  });

  it('є зворотною до парсингу', () => {
    const original = parseApartmentSearchParams({
      rooms: '2,3',
      project: 'verde',
      priceTo: '6000000',
      terrace: '1',
      sort: 'area-desc',
    });

    const restored = parseApartmentSearchParams(
      Object.fromEntries(new URLSearchParams(serializeApartmentSearchParams(original))),
    );

    expect(restored).toEqual(original);
  });
});

describe('hasActiveFilters', () => {
  it('не рахує сортування та пагінацію за фільтр', () => {
    const params = parseApartmentSearchParams({ sort: 'price-desc', page: '3' });
    expect(hasActiveFilters(params)).toBe(false);
  });

  it('бачить будь-який змістовний фільтр', () => {
    expect(hasActiveFilters(parseApartmentSearchParams({ terrace: '1' }))).toBe(true);
    expect(hasActiveFilters(parseApartmentSearchParams({ areaFrom: '60' }))).toBe(true);
  });
});
