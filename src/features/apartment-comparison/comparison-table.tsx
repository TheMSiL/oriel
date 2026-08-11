'use client';

import Image from 'next/image';
import Link from 'next/link';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';

import { ApartmentStatusBadge } from '@/components/ui/apartment-status';
import { ButtonLink } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { useCompareStore } from '@/features/apartment-comparison/store';
import { useIsMounted } from '@/lib/hooks/use-media-query';
import { VIEW_LABEL } from '@/lib/search/apartment-params';
import { cn } from '@/lib/utils/cn';
import {
  formatArea,
  formatPrice,
  formatPricePerSquareMeter,
  formatQuarter,
  formatRooms,
} from '@/lib/utils/format';
import type { ApartmentCardDto } from '@/types';

type Row = {
  label: string;
  render: (apartment: ApartmentCardDto) => React.ReactNode;
  /** Підсвічувати найкраще значення в рядку */
  best?: 'min' | 'max';
  value?: (apartment: ApartmentCardDto) => number;
};

const ROWS: Row[] = [
  { label: 'Житловий комплекс', render: (a) => a.projectName },
  { label: 'Будинок', render: (a) => a.buildingName },
  { label: 'Секція', render: (a) => a.sectionName },
  {
    label: 'Поверх',
    render: (a) => `${a.floorNumber} з ${a.floorsTotal}`,
    value: (a) => a.floorNumber,
  },
  { label: 'Кімнатність', render: (a) => formatRooms(a.rooms) },
  {
    label: 'Площа',
    render: (a) => formatArea(a.area),
    best: 'max',
    value: (a) => a.area,
  },
  {
    label: 'Ціна',
    render: (a) => formatPrice(a.priceMinor),
    best: 'min',
    value: (a) => a.priceMinor,
  },
  {
    label: 'Ціна за м²',
    render: (a) => formatPricePerSquareMeter(a.pricePerSquareMeterMinor),
    best: 'min',
    value: (a) => a.pricePerSquareMeterMinor,
  },
  { label: 'Вид з вікон', render: (a) => (a.view ? (VIEW_LABEL[a.view] ?? a.view) : '—') },
  { label: 'Балкон', render: (a) => (a.hasBalcony ? 'Є' : '—') },
  { label: 'Тераса', render: (a) => (a.hasTerrace ? 'Є' : '—') },
  { label: 'Дворівнева', render: (a) => (a.isDuplex ? 'Так' : '—') },
  {
    label: 'Готовність',
    render: (a) => formatQuarter(a.completionQuarter, a.completionYear),
  },
  { label: 'Статус', render: (a) => <ApartmentStatusBadge status={a.status} /> },
];

export function ComparisonTable() {
  const mounted = useIsMounted();
  const publicIds = useCompareStore((state) => state.publicIds);
  const remove = useCompareStore((state) => state.remove);
  const clear = useCompareStore((state) => state.clear);

  const [loaded, setLoaded] = useState<ApartmentCardDto[] | null>(null);
  const [failed, setFailed] = useState(false);

  // Порожній список не потребує запиту — обчислюємо його, а не зберігаємо в стані
  const apartments = publicIds.length === 0 ? [] : loaded;

  useEffect(() => {
    if (!mounted || publicIds.length === 0) return;

    const controller = new AbortController();

    fetch('/api/comparison', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ publicIds }),
      signal: controller.signal,
    })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error('failed'))))
      .then((data: { apartments: ApartmentCardDto[] }) => setLoaded(data.apartments))
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === 'AbortError') return;
        setFailed(true);
      });

    return () => controller.abort();
  }, [mounted, publicIds]);

  if (!mounted || apartments === null) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2].map((index) => (
          <div key={index} className="skeleton h-[420px] rounded-[var(--radius-sm)]" />
        ))}
      </div>
    );
  }

  if (failed) {
    return (
      <ErrorState
        title="Не вдалося завантажити порівняння"
        description="Спробуйте оновити сторінку. Список квартир збережений у вашому браузері й не втрачений."
        onRetry={() => window.location.reload()}
      />
    );
  }

  if (apartments.length === 0) {
    return (
      <EmptyState
        title="У порівнянні поки порожньо"
        description="Додайте до чотирьох квартир із каталогу — і побачите їхні характеристики поруч, у одній таблиці."
        action={<ButtonLink href="/apartments">Перейти до каталогу</ButtonLink>}
        secondaryAction={
          <ButtonLink href="/projects" variant="ghost">
            Дивитись комплекси
          </ButtonLink>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={clear}
          className="text-[0.875rem] text-[var(--text-muted)] underline underline-offset-4 transition-colors hover:text-[var(--accent)]"
        >
          Очистити порівняння
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-[0.9375rem]">
          <caption className="sr-only">Порівняння обраних квартир</caption>

          <thead>
            <tr>
              {/* Закріплена колонка параметрів */}
              <th
                scope="col"
                className="sticky left-0 z-10 w-[180px] bg-[var(--bg-base)] p-4 text-left align-bottom"
              >
                <span className="eyebrow">Параметр</span>
              </th>

              {apartments.map((apartment) => (
                <th key={apartment.id} scope="col" className="w-[240px] p-4 text-left align-bottom">
                  <div className="flex flex-col gap-3">
                    <div className="relative aspect-square overflow-hidden bg-[var(--bg-elevated)]">
                      <Image
                        src={apartment.planImage}
                        alt={`Планування квартири №${apartment.number}`}
                        fill
                        sizes="240px"
                        className="object-contain p-2"
                      />
                      <button
                        type="button"
                        onClick={() => remove(apartment.publicId)}
                        aria-label={`Прибрати квартиру №${apartment.number} з порівняння`}
                        className="glass absolute top-2 right-2 inline-flex size-8 items-center justify-center rounded-full"
                      >
                        <X className="size-4" aria-hidden />
                      </button>
                    </div>

                    <Link
                      href={`/apartments/${apartment.publicId}`}
                      className="font-medium transition-colors hover:text-[var(--accent)]"
                    >
                      № {apartment.number}
                    </Link>
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {ROWS.map((row) => {
              const values = row.value ? apartments.map(row.value) : [];
              const bestValue =
                row.best && values.length > 1
                  ? row.best === 'min'
                    ? Math.min(...values)
                    : Math.max(...values)
                  : null;

              return (
                <tr key={row.label} className="border-t border-[var(--border-subtle)]">
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-[var(--bg-base)] p-4 text-left font-normal text-[var(--text-muted)]"
                  >
                    {row.label}
                  </th>

                  {apartments.map((apartment, index) => {
                    const isBest =
                      bestValue !== null && row.value && row.value(apartment) === bestValue;

                    return (
                      <td
                        key={apartment.id}
                        className={cn('tabular p-4', isBest && 'font-medium text-[var(--accent)]')}
                      >
                        {row.render(apartment)}
                        {isBest ? (
                          <span className="sr-only">
                            {' '}
                            — найкраще значення серед {apartments.length}
                          </span>
                        ) : null}
                        {index === apartments.length - 1 ? null : null}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
