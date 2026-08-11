import 'server-only';

/** Prisma Decimal → number. Використовується лише на межі DTO. */
export function toNumber(value: unknown): number {
  if (value === null || value === undefined) return 0;
  if (typeof value === 'number') return value;
  if (typeof value === 'bigint') return Number(value);
  return Number(value.toString());
}

/** Prisma Decimal → number | null */
export function toNullableNumber(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  return toNumber(value);
}

/** Date → ISO-рядок для передачі у Client Components. */
export function toIso(value: Date | null | undefined): string | null {
  return value ? value.toISOString() : null;
}
