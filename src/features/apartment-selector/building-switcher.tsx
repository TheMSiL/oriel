'use client';

import Image from 'next/image';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { BUILDING_STATUS_LABEL } from '@/features/masterplan/masterplan';
import { cn } from '@/lib/utils/cn';
import { formatPriceShort, formatQuarter, plural } from '@/lib/utils/format';
import type { BuildingDto } from '@/types';

type BuildingSwitcherProps = {
  buildings: BuildingDto[];
  className?: string;
};

/**
 * Перемикач будинків у межах комплексу.
 * Активний будинок зберігається в URL (`?building=B1`), тому вибір
 * переживає перезавантаження й ділиться посиланням.
 */
export function BuildingSwitcher({ buildings, className }: BuildingSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeCodes = (searchParams.get('building') ?? '')
    .split(',')
    .map((value) => value.trim().toUpperCase())
    .filter(Boolean);

  const select = (code: string | null) => {
    const next = new URLSearchParams(searchParams.toString());

    if (code === null) next.delete('building');
    else next.set('building', code);

    next.delete('page');
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const active = buildings.find((building) => activeCodes.includes(building.code)) ?? null;

  return (
    <div className={cn('flex flex-col gap-6', className)}>
      <div
        role="group"
        aria-label="Будинок"
        className="no-scrollbar flex gap-2 overflow-x-auto pb-1"
      >
        <button
          type="button"
          aria-pressed={activeCodes.length === 0}
          onClick={() => select(null)}
          className={cn(
            'inline-flex h-11 shrink-0 items-center rounded-[var(--radius-full)] border px-5 text-[0.875rem] transition-colors duration-[var(--dur-fast)]',
            activeCodes.length === 0
              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
              : 'border-[var(--border-subtle)] hover:border-[var(--accent)]',
          )}
        >
          Усі будинки
        </button>

        {buildings.map((building) => {
          const isActive = activeCodes.includes(building.code);

          return (
            <button
              key={building.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => select(building.code)}
              className={cn(
                'inline-flex h-11 shrink-0 items-center gap-2 rounded-[var(--radius-full)] border px-5 text-[0.875rem] transition-colors duration-[var(--dur-fast)]',
                isActive
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : 'border-[var(--border-subtle)] hover:border-[var(--accent)]',
                building.availableCount === 0 && !isActive && 'text-[var(--text-muted)]',
              )}
            >
              {building.name}
              <span className="tabular text-[0.6875rem] opacity-70">{building.availableCount}</span>
            </button>
          );
        })}
      </div>

      {active ? (
        <div className="grid gap-6 border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:grid-cols-[220px_1fr] sm:items-center">
          {active.facadeImage ? (
            <div className="relative aspect-[3/4] overflow-hidden bg-[var(--bg-base)]">
              <Image
                src={active.facadeImage}
                alt={`Фасад: ${active.name}`}
                fill
                sizes="220px"
                className="object-cover"
              />
            </div>
          ) : null}

          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="type-h3">{active.name}</h2>
              <span className="text-[0.75rem] tracking-[0.04em] text-[var(--accent)] uppercase">
                {BUILDING_STATUS_LABEL[active.status]}
              </span>
            </div>

            {active.description ? (
              <p className="measure text-[0.9375rem] text-[var(--text-secondary)]">
                {active.description}
              </p>
            ) : null}

            <dl className="grid grid-cols-2 gap-x-8 gap-y-3 text-[0.875rem] sm:grid-cols-4">
              <div className="flex flex-col gap-1">
                <dt className="eyebrow">Поверхів</dt>
                <dd className="tabular">{active.floorsCount}</dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="eyebrow">Секцій</dt>
                <dd className="tabular">{active.sectionsCount}</dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="eyebrow">Здача</dt>
                <dd className="tabular">
                  {formatQuarter(active.completionQuarter, active.completionYear)}
                </dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="eyebrow">Ціна від</dt>
                <dd className="tabular">
                  {active.priceFromMinor ? formatPriceShort(active.priceFromMinor) : '—'}
                </dd>
              </div>
            </dl>

            <p className="text-[0.8125rem] text-[var(--text-muted)]">
              {active.availableCount}{' '}
              {plural(active.availableCount, [
                'вільна квартира',
                'вільні квартири',
                'вільних квартир',
              ])}{' '}
              у цьому будинку
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
