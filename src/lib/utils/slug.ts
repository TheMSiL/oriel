const TRANSLIT_MAP: Record<string, string> = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'h',
  ґ: 'g',
  д: 'd',
  е: 'e',
  є: 'ie',
  ж: 'zh',
  з: 'z',
  и: 'y',
  і: 'i',
  ї: 'i',
  й: 'i',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ф: 'f',
  х: 'kh',
  ц: 'ts',
  ч: 'ch',
  ш: 'sh',
  щ: 'shch',
  ь: '',
  ю: 'iu',
  я: 'ia',
  "'": '',
  '’': '',
};

/** Транслітерація українською офіційною схемою + нормалізація у slug. */
export function slugify(input: string): string {
  const lower = input.toLowerCase().trim();

  let result = '';
  for (const char of lower) {
    const mapped = TRANSLIT_MAP[char];
    result += mapped !== undefined ? mapped : char;
  }

  return result
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

/**
 * Стабільний публічний ідентифікатор квартири.
 * verde + B1 + S2 + 9 + 04 → «verde-b1-s2-f09-04»
 */
export function buildApartmentPublicId(params: {
  projectSlug: string;
  buildingCode: string;
  sectionCode: string;
  floorNumber: number;
  number: string;
}): string {
  const floor = String(params.floorNumber).padStart(2, '0');
  return [
    params.projectSlug,
    params.buildingCode.toLowerCase(),
    params.sectionCode.toLowerCase(),
    `f${floor}`,
    params.number.toLowerCase(),
  ].join('-');
}

/** Публічний ідентифікатор комерційного приміщення. */
export function buildCommercialPublicId(params: {
  projectSlug: string;
  buildingCode: string;
  number: string;
}): string {
  return [
    params.projectSlug,
    params.buildingCode.toLowerCase(),
    'com',
    params.number.toLowerCase(),
  ].join('-');
}
