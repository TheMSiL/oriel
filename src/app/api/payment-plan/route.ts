import { NextResponse } from 'next/server';
import { z } from 'zod';

import { PAYMENT_FREQUENCIES, PAYMENT_PLAN_LIMITS } from '@/lib/finance/payment-plan';
import { checkRateLimit } from '@/lib/rate-limit';
import { paymentPlanService } from '@/server/services/payment-plan-service';

const bodySchema = z.object({
  apartmentId: z.string().min(3).max(80),
  downPaymentPercent: z
    .number()
    .min(PAYMENT_PLAN_LIMITS.minDownPaymentPercent)
    .max(PAYMENT_PLAN_LIMITS.maxDownPaymentPercent),
  months: z.number().int().min(PAYMENT_PLAN_LIMITS.minMonths).max(PAYMENT_PLAN_LIMITS.maxMonths),
  frequency: z.enum(PAYMENT_FREQUENCIES),
});

export async function POST(request: Request) {
  const limit = checkRateLimit(request, { key: 'payment-plan', limit: 60, windowMs: 60_000 });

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

  const { apartmentId, ...input } = parsed.data;
  const result = await paymentPlanService.calculateForApartment(apartmentId, input);

  if (!result) {
    return NextResponse.json({ error: 'Квартиру не знайдено' }, { status: 404 });
  }

  return NextResponse.json({ result }, { headers: { 'Cache-Control': 'no-store' } });
}
