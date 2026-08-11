import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

import { ApartmentStatusBadge } from '@/components/ui/apartment-status';
import { cn } from '@/lib/utils/cn';
import {
  formatArea,
  formatFloor,
  formatPrice,
  formatPricePerSquareMeter,
  formatQuarter,
  formatRooms,
} from '@/lib/utils/format';
import type { ApartmentCardDto } from '@/types';

type ApartmentCardProps = {
  apartment: ApartmentCardDto;
  /** `grid` — план зверху, `list` — горизонтальний рядок */
  layout?: 'grid' | 'list';
  className?: string;
  /** Слот під кнопку порівняння */
  action?: React.ReactNode;
};

export function ApartmentCard({
  apartment,
  layout = 'grid',
  className,
  action,
}: ApartmentCardProps) {
  const isList = layout === 'list';
  const isSold = apartment.status === 'SOLD';

  const tags = [
    apartment.hasTerrace ? 'Тераса' : null,
    apartment.hasBalcony && !apartment.hasTerrace ? 'Балкон' : null,
    apartment.isDuplex ? 'Дворівнева' : null,
  ].filter(Boolean) as string[];

  return (
    <article
      className={cn(
        'group relative flex border border-[var(--border-subtle)] bg-[var(--bg-elevated)] transition-[border-color,box-shadow] duration-[var(--dur-base)]',
        'hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-sm)]',
        isList ? 'flex-col sm:flex-row sm:items-stretch' : 'flex-col',
        className,
      )}
    >
      <Link
        href={`/apartments/${apartment.publicId}`}
        className={cn(
          'relative shrink-0 overflow-hidden bg-[var(--bg-base)]',
          isList ? 'aspect-[4/3] sm:aspect-auto sm:w-[220px]' : 'aspect-square',
        )}
        aria-label={`${formatRooms(apartment.rooms)} квартира ${formatArea(apartment.area)}, ЖК ${apartment.projectName}`}
        tabIndex={-1}
      >
        <Image
          src={apartment.planImage}
          alt={`Планування квартири №${apartment.number}, ${formatRooms(apartment.rooms)}, ${formatArea(apartment.area)}`}
          fill
          sizes={isList ? '220px' : '(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 100vw'}
          className={cn(
            'object-contain p-3 transition-transform duration-[var(--dur-slow)] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]',
            isSold && 'opacity-55',
          )}
        />
      </Link>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h3 className="text-[1.0625rem] font-medium">
              <Link
                href={`/apartments/${apartment.publicId}`}
                className="after:absolute after:inset-0 focus-visible:outline-none"
              >
                {formatRooms(apartment.rooms)}, {formatArea(apartment.area)}
              </Link>
            </h3>
            <p className="text-[0.8125rem] text-[var(--text-muted)]">
              ЖК {apartment.projectName} · {apartment.buildingName} · {apartment.sectionName}
            </p>
          </div>

          <ApartmentStatusBadge status={apartment.status} />
        </div>

        <dl className="grid grid-cols-2 gap-x-5 gap-y-2 text-[0.8125rem]">
          <div className="flex justify-between gap-2">
            <dt className="text-[var(--text-muted)]">Поверх</dt>
            <dd className="tabular">
              {apartment.floorNumber} / {apartment.floorsTotal}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-[var(--text-muted)]">Здача</dt>
            <dd className="tabular">
              {formatQuarter(apartment.completionQuarter, apartment.completionYear)}
            </dd>
          </div>
        </dl>

        {tags.length > 0 ? (
          <ul className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <li
                key={tag}
                className="inline-flex h-6 items-center rounded-[var(--radius-full)] bg-[var(--bg-alt)] px-2.5 text-[0.6875rem] tracking-[0.04em] text-[var(--text-secondary)] uppercase"
              >
                {tag}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-auto flex items-end justify-between gap-4 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex flex-col gap-0.5">
            <span
              className={cn(
                'font-display tabular text-[1.25rem] leading-none',
                isSold && 'text-[var(--text-muted)] line-through decoration-1',
              )}
            >
              {formatPrice(apartment.priceMinor)}
            </span>
            <span className="tabular text-[0.75rem] text-[var(--text-muted)]">
              {formatPricePerSquareMeter(apartment.pricePerSquareMeterMinor)}
            </span>
          </div>

          <span className="relative z-10 flex items-center gap-2">
            {action}
            <ArrowUpRight
              aria-hidden
              className="size-4 text-[var(--accent)] transition-transform duration-[var(--dur-base)] ease-[var(--ease-out-expo)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </span>
        </div>

        <span className="sr-only">{formatFloor(apartment.floorNumber, apartment.floorsTotal)}</span>
      </div>
    </article>
  );
}
