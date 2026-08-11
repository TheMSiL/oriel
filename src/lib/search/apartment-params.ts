import { z } from 'zod';

/**
 * Парсинг та серіалізація фільтрів каталогу.
 *
 * Стан фільтрів живе виключно в URL — результат можна переслати,
 * зберегти в закладки й відкрити з кнопки «назад».
 * Модуль не залежить від Prisma й покривається unit-тестами.
 */

export const SORT_OPTIONS = [
  'price-asc',
  'price-desc',
  'area-asc',
  'area-desc',
  'floor-asc',
  'floor-desc',
] as const;

export type SortOption = (typeof SORT_OPTIONS)[number];

export const APARTMENT_STATUSES = ['AVAILABLE', 'RESERVED', 'SOLD'] as const;

export const DEFAULT_PER_PAGE = 12;
export const MAX_PER_PAGE = 48;

export type ApartmentSearchParams = {
  project: string[];
  building: string[];
  rooms: number[];
  priceFrom?: number;
  priceTo?: number;
  areaFrom?: number;
  areaTo?: number;
  floorFrom?: number;
  floorTo?: number;
  status: (typeof APARTMENT_STATUSES)[number][];
  view: string[];
  balcony?: boolean;
  terrace?: boolean;
  duplex?: boolean;
  sort: SortOption;
  page: number;
  perPage: number;
};

/** Значення, які не потрібно писати в URL. */
export const DEFAULTS = {
  sort: 'price-asc' as SortOption,
  page: 1,
  perPage: DEFAULT_PER_PAGE,
};

const csvNumbers = (raw: string | undefined): number[] =>
  (raw ?? '')
    .split(',')
    // Порожні фрагменти треба відсіяти ДО Number(): Number('') === 0,
    // інакше порожній запит дав би rooms=[0] і каталог показав би самі студії
    .map((value) => value.trim())
    .filter(Boolean)
    .map(Number)
    .filter((value) => Number.isFinite(value));

const csvStrings = (raw: string | undefined): string[] =>
  (raw ?? '')
    .split(',')
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);

const positiveInt = z.coerce.number().int().positive();

/** Приймає як `?rooms=1,2`, так і `?rooms=1&rooms=2`. */
function flatten(value: string | string[] | undefined): string | undefined {
  if (value === undefined) return undefined;
  return Array.isArray(value) ? value.join(',') : value;
}

export type RawSearchParams = Record<string, string | string[] | undefined>;

export function parseApartmentSearchParams(raw: RawSearchParams): ApartmentSearchParams {
  const get = (key: string) => flatten(raw[key]);

  const clampRange = (
    from: number | undefined,
    to: number | undefined,
  ): [number | undefined, number | undefined] => {
    if (from !== undefined && to !== undefined && from > to) return [to, from];
    return [from, to];
  };

  const parseNumber = (key: string): number | undefined => {
    const parsed = z.coerce.number().finite().nonnegative().safeParse(get(key));
    return parsed.success ? parsed.data : undefined;
  };

  const [priceFrom, priceTo] = clampRange(parseNumber('priceFrom'), parseNumber('priceTo'));
  const [areaFrom, areaTo] = clampRange(parseNumber('areaFrom'), parseNumber('areaTo'));
  const [floorFrom, floorTo] = clampRange(parseNumber('floorFrom'), parseNumber('floorTo'));

  const sortCandidate = get('sort');
  const sort = SORT_OPTIONS.includes(sortCandidate as SortOption)
    ? (sortCandidate as SortOption)
    : DEFAULTS.sort;

  const pageParsed = positiveInt.safeParse(get('page'));
  const perPageParsed = positiveInt.safeParse(get('perPage'));

  const statuses = csvStrings(get('status'))
    .map((value) => value.toUpperCase())
    .filter((value): value is (typeof APARTMENT_STATUSES)[number] =>
      APARTMENT_STATUSES.includes(value as (typeof APARTMENT_STATUSES)[number]),
    );

  const boolean = (key: string): boolean | undefined => {
    const value = get(key);
    if (value === '1' || value === 'true') return true;
    if (value === '0' || value === 'false') return false;
    return undefined;
  };

  return {
    project: csvStrings(get('project')),
    building: csvStrings(get('building')).map((value) => value.toUpperCase()),
    rooms: [...new Set(csvNumbers(get('rooms')).filter((value) => value >= 0 && value <= 6))].sort(
      (a, b) => a - b,
    ),
    priceFrom,
    priceTo,
    areaFrom,
    areaTo,
    floorFrom,
    floorTo,
    status: statuses,
    view: csvStrings(get('view')),
    balcony: boolean('balcony'),
    terrace: boolean('terrace'),
    duplex: boolean('duplex'),
    sort,
    page: pageParsed.success ? pageParsed.data : DEFAULTS.page,
    perPage: perPageParsed.success ? Math.min(perPageParsed.data, MAX_PER_PAGE) : DEFAULTS.perPage,
  };
}

/** Зворотна операція: стан → query-рядок без значень за замовчуванням. */
export function serializeApartmentSearchParams(params: Partial<ApartmentSearchParams>): string {
  const search = new URLSearchParams();

  const setList = (key: string, values: (string | number)[] | undefined) => {
    if (values && values.length > 0) search.set(key, values.join(','));
  };

  const setNumber = (key: string, value: number | undefined) => {
    if (value !== undefined) search.set(key, String(Math.round(value)));
  };

  const setBoolean = (key: string, value: boolean | undefined) => {
    if (value === true) search.set(key, '1');
    if (value === false) search.set(key, '0');
  };

  setList('project', params.project);
  setList('building', params.building);
  setList('rooms', params.rooms);
  setNumber('priceFrom', params.priceFrom);
  setNumber('priceTo', params.priceTo);
  setNumber('areaFrom', params.areaFrom);
  setNumber('areaTo', params.areaTo);
  setNumber('floorFrom', params.floorFrom);
  setNumber('floorTo', params.floorTo);
  setList('status', params.status);
  setList('view', params.view);
  setBoolean('balcony', params.balcony);
  setBoolean('terrace', params.terrace);
  setBoolean('duplex', params.duplex);

  if (params.sort && params.sort !== DEFAULTS.sort) search.set('sort', params.sort);
  if (params.page && params.page !== DEFAULTS.page) search.set('page', String(params.page));
  if (params.perPage && params.perPage !== DEFAULTS.perPage) {
    search.set('perPage', String(params.perPage));
  }

  search.sort();
  return search.toString();
}

/** Чи застосований хоч один фільтр (сортування й пагінація не рахуються). */
export function hasActiveFilters(params: ApartmentSearchParams): boolean {
  return (
    params.project.length > 0 ||
    params.building.length > 0 ||
    params.rooms.length > 0 ||
    params.status.length > 0 ||
    params.view.length > 0 ||
    params.priceFrom !== undefined ||
    params.priceTo !== undefined ||
    params.areaFrom !== undefined ||
    params.areaTo !== undefined ||
    params.floorFrom !== undefined ||
    params.floorTo !== undefined ||
    params.balcony !== undefined ||
    params.terrace !== undefined ||
    params.duplex !== undefined
  );
}

export const SORT_LABEL: Record<SortOption, string> = {
  'price-asc': 'Спочатку дешевші',
  'price-desc': 'Спочатку дорожчі',
  'area-asc': 'Менша площа',
  'area-desc': 'Більша площа',
  'floor-asc': 'Нижчий поверх',
  'floor-desc': 'Вищий поверх',
};

export const VIEW_LABEL: Record<string, string> = {
  park: 'На парк',
  city: 'На місто',
  river: 'На річку',
  courtyard: 'У двір',
  panoramic: 'Панорамний',
};
