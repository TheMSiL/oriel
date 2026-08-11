import { NextResponse } from 'next/server';
import { z } from 'zod';

import { SITE } from '@/data/site';
import { buildSimplePdf } from '@/lib/pdf/simple-pdf';
import { VIEW_LABEL } from '@/lib/search/apartment-params';
import {
  formatArea,
  formatPhone,
  formatPrice,
  formatPricePerSquareMeter,
  formatQuarter,
  formatRooms,
} from '@/lib/utils/format';
import { getApartmentByPublicId } from '@/server/queries/apartments';

const paramsSchema = z.object({ publicId: z.string().min(3).max(80) });

/** Картка квартири у PDF. Ідентифікатор валідується, дані беруться з БД. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ publicId: string }> },
) {
  const parsed = paramsSchema.safeParse(await params);

  if (!parsed.success) {
    return NextResponse.json({ error: 'Некоректний ідентифікатор' }, { status: 400 });
  }

  const apartment = await getApartmentByPublicId(parsed.data.publicId);

  if (!apartment) {
    return NextResponse.json({ error: 'Квартиру не знайдено' }, { status: 404 });
  }

  const statusLabel =
    apartment.status === 'AVAILABLE'
      ? 'Вільна'
      : apartment.status === 'RESERVED'
        ? 'Заброньована'
        : 'Продана';

  const pdf = buildSimplePdf(`Картка квартири № ${apartment.number}`, [
    { text: `Житловий комплекс: ${apartment.projectName} (${apartment.projectDistrict})` },
    { text: `Будинок: ${apartment.buildingName}, ${apartment.sectionName}` },
    { text: `Поверх: ${apartment.floorNumber} з ${apartment.floorsTotal}` },
    { text: `Кімнатність: ${formatRooms(apartment.rooms)}`, gap: 26 },
    { text: `Загальна площа: ${formatArea(apartment.area)}` },
    ...(apartment.livingArea
      ? [{ text: `Житлова площа: ${formatArea(apartment.livingArea)}` }]
      : []),
    ...(apartment.kitchenArea ? [{ text: `Кухня: ${formatArea(apartment.kitchenArea)}` }] : []),
    ...(apartment.balconyArea ? [{ text: `Балкон: ${formatArea(apartment.balconyArea)}` }] : []),
    ...(apartment.terraceArea ? [{ text: `Тераса: ${formatArea(apartment.terraceArea)}` }] : []),
    { text: `Висота стелі: ${apartment.ceilingHeight} м` },
    ...(apartment.view
      ? [{ text: `Вид з вікон: ${VIEW_LABEL[apartment.view] ?? apartment.view}` }]
      : []),
    ...(apartment.orientation ? [{ text: `Орієнтація: ${apartment.orientation}`, gap: 26 }] : []),
    { text: `Вартість: ${formatPrice(apartment.priceMinor)}`, size: 13 },
    { text: `Ціна за метр: ${formatPricePerSquareMeter(apartment.pricePerSquareMeterMinor)}` },
    { text: `Статус: ${statusLabel}` },
    {
      text: `Введення в експлуатацію: ${formatQuarter(apartment.completionQuarter, apartment.completionYear)}`,
      gap: 30,
    },
    { text: `Відділ продажу: ${formatPhone(SITE.phone)}` },
    { text: `${SITE.email} · ${SITE.url}/apartments/${apartment.publicId}` },
  ]);

  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="oriel-${apartment.publicId}.pdf"`,
      'Cache-Control': 'public, max-age=300',
    },
  });
}
