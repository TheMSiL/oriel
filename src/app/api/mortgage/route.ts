import { NextResponse } from 'next/server';
import { z } from 'zod';

import { MORTGAGE_LIMITS } from '@/lib/finance/mortgage';
import { checkRateLimit } from '@/lib/rate-limit';
import { mortgageService } from '@/server/services/payment-plan-service';

const bodySchema = z.object({
  apartmentId: z.string().min(3).max(80).optional(),
  /** Дозволяємо вручну задану вартість лише для загального калькулятора */
  priceMinor: z.number().int().positive().max(2_000_000_000_000).optional(),
  downPaymentPercent: z
    .number()
    .min(MORTGAGE_LIMITS.minDownPaymentPercent)
    .max(MORTGAGE_LIMITS.maxDownPaymentPercent),
  annualRatePercent: z
    .number()
    .min(MORTGAGE_LIMITS.minRatePercent)
    .max(MORTGAGE_LIMITS.maxRatePercent),
  years: z.number().int().min(MORTGAGE_LIMITS.minYears).max(MORTGAGE_LIMITS.maxYears),
});

export async function POST(request: Request) {
  const limit = checkRateLimit(request, { key: 'mortgage', limit: 60, windowMs: 60_000 });

  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Забагато запитів. Спробуйте за хвилину.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } },
    );
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'Некоректний формат запиту' }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: 'Некоректні параметри розрахунку' }, { status: 422 });
  }

  const { apartmentId, priceMinor, ...input } = parsed.data;

  // Якщо вказана квартира — ціна береться з бази, а не з тіла запиту
  const result = apartmentId
    ? await mortgageService.calculateForApartment(apartmentId, input)
    : priceMinor
      ? await mortgageService.calculate({ ...input, priceMinor })
      : null;

  if (!result) {
    return NextResponse.json(
      { error: 'Потрібно вказати квартиру або вартість' },
      { status: apartmentId ? 404 : 422 },
    );
  }

  return NextResponse.json({ result }, { headers: { 'Cache-Control': 'no-store' } });
}
