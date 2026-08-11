/**
 * Форматування українською.
 * Гроші всюди приймаються у мінімальних одиницях (копійках).
 */

const NBSP = ' ';

/** Українське відмінювання: [1, 2-4, 5+]. */
export function plural(count: number, forms: [string, string, string]): string {
  const abs = Math.abs(Math.trunc(count));
  const mod10 = abs % 10;
  const mod100 = abs % 100;

  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}

function groupDigits(value: string): string {
  return value.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
}

/** 485000000 → «4 850 000 ₴» */
export function formatPrice(minorUnits: number | bigint, options?: { currency?: boolean }): string {
  const major = Math.round(Number(minorUnits) / 100);
  const formatted = groupDigits(String(major));
  return options?.currency === false ? formatted : `${formatted}${NBSP}₴`;
}

/** 485000000 → «4,85 млн ₴» — для карток і компактних місць. */
export function formatPriceShort(minorUnits: number | bigint): string {
  const major = Number(minorUnits) / 100;

  if (major >= 1_000_000) {
    const millions = major / 1_000_000;
    const digits = millions >= 10 ? 1 : 2;
    return `${millions.toFixed(digits).replace('.', ',')}${NBSP}млн${NBSP}₴`;
  }

  if (major >= 1_000) {
    return `${Math.round(major / 1_000)}${NBSP}тис.${NBSP}₴`;
  }

  return `${groupDigits(String(Math.round(major)))}${NBSP}₴`;
}

/** 7085000 → «70 850 ₴/м²» */
export function formatPricePerSquareMeter(minorUnits: number | bigint): string {
  return `${formatPrice(minorUnits)}/м²`;
}

/** 68.4 → «68,4 м²» */
export function formatArea(area: number, options?: { unit?: boolean }): string {
  const rounded = Math.round(area * 10) / 10;
  const text = rounded.toFixed(1).replace('.', ',').replace(/,0$/, '');
  return options?.unit === false ? text : `${text}${NBSP}м²`;
}

/** 0 → «Студія», 2 → «2-кімнатна» */
export function formatRooms(rooms: number): string {
  return rooms === 0 ? 'Студія' : `${rooms}-кімнатна`;
}

/** 0 → «Студія», 2 → «2 кімнати» */
export function formatRoomsCount(rooms: number): string {
  if (rooms === 0) return 'Студія';
  return `${rooms}${NBSP}${plural(rooms, ['кімната', 'кімнати', 'кімнат'])}`;
}

/** 9, 16 → «9 з 16 поверху» */
export function formatFloor(floor: number, total?: number): string {
  return total ? `${floor}${NBSP}з${NBSP}${total}${NBSP}поверху` : `${floor}${NBSP}поверх`;
}

const ROMAN_QUARTERS = ['I', 'II', 'III', 'IV'] as const;

/** (4, 2026) → «IV кв. 2026» */
export function formatQuarter(quarter: number, year: number): string {
  const roman = ROMAN_QUARTERS[Math.min(Math.max(quarter, 1), 4) - 1] ?? 'I';
  return `${roman}${NBSP}кв.${NBSP}${year}`;
}

const MONTHS_GENITIVE = [
  'січня',
  'лютого',
  'березня',
  'квітня',
  'травня',
  'червня',
  'липня',
  'серпня',
  'вересня',
  'жовтня',
  'листопада',
  'грудня',
] as const;

const MONTHS_NOMINATIVE = [
  'Січень',
  'Лютий',
  'Березень',
  'Квітень',
  'Травень',
  'Червень',
  'Липень',
  'Серпень',
  'Вересень',
  'Жовтень',
  'Листопад',
  'Грудень',
] as const;

/** «12 березня 2026» */
export function formatDate(date: Date | string): string {
  const value = typeof date === 'string' ? new Date(date) : date;
  const month = MONTHS_GENITIVE[value.getMonth()] ?? '';
  return `${value.getDate()} ${month} ${value.getFullYear()}`;
}

/** «Березень 2026» */
export function formatMonthYear(month: number, year: number): string {
  const name = MONTHS_NOMINATIVE[Math.min(Math.max(month, 1), 12) - 1] ?? '';
  return `${name} ${year}`;
}

export function monthName(month: number): string {
  return MONTHS_NOMINATIVE[Math.min(Math.max(month, 1), 12) - 1] ?? '';
}

/** «+38 (067) 123-45-67» з «+380671234567» */
export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');

  // Приводимо до національного формату з 10 цифр: 0XXXXXXXXX
  const national = digits.startsWith('380')
    ? `0${digits.slice(3)}`
    : digits.length === 9
      ? `0${digits}`
      : digits;

  if (national.length !== 10 || !national.startsWith('0')) return phone;

  return `+38 (${national.slice(0, 3)}) ${national.slice(3, 6)}-${national.slice(
    6,
    8,
  )}-${national.slice(8, 10)}`;
}

/** «5 хв» */
export function formatWalkTime(minutes: number): string {
  return `${minutes}${NBSP}хв`;
}

/** 1200 → «1,2 км», 400 → «400 м» */
export function formatDistance(metres: number): string {
  if (metres >= 1000) {
    return `${(metres / 1000).toFixed(1).replace('.', ',')}${NBSP}км`;
  }
  return `${metres}${NBSP}м`;
}

/** Число з розрядами: 3200 → «3 200» */
export function formatNumber(value: number): string {
  return groupDigits(String(Math.round(value)));
}
