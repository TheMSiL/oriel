import { NextResponse } from 'next/server';
import { z } from 'zod';

import { resolveApartmentsByPublicIds } from '@/server/queries/apartments';

const bodySchema = z.object({
  publicIds: z.array(z.string().min(1).max(80)).max(4),
});

/**
 * Резолв списку порівняння.
 * Ідентифікатори приходять з localStorage, тому їм не довіряємо:
 * повертаємо лише ті квартири, які реально існують у базі.
 */
export async function POST(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'Некоректний формат запиту' }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: 'Некоректний список квартир' }, { status: 422 });
  }

  const apartments = await resolveApartmentsByPublicIds(parsed.data.publicIds);

  return NextResponse.json({ apartments }, { headers: { 'Cache-Control': 'no-store' } });
}
