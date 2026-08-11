import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

import { cn } from '@/lib/utils/cn';
import { formatArea, formatPrice, formatPricePerSquareMeter } from '@/lib/utils/format';
import type { CommercialPurpose, CommercialStatus, CommercialUnitDto } from '@/types';

export const COMMERCIAL_PURPOSE_LABEL: Record<CommercialPurpose, string> = {
  RETAIL: 'Торгівля',
  OFFICE: 'Офіс',
  RESTAURANT: 'Ресторан',
  SERVICE: 'Послуги',
  SHOWROOM: 'Шоурум',
};

export const COMMERCIAL_STATUS_LABEL: Record<CommercialStatus, string> = {
  AVAILABLE: 'Вільне',
  RESERVED: 'Заброньоване',
  SOLD: 'Продане',
};

export function CommercialCard({ unit }: { unit: CommercialUnitDto }) {
  const isSold = unit.status === 'SOLD';

  return (
    <article className="group relative flex flex-col border border-[var(--border-subtle)] bg-[var(--bg-elevated)] transition-[border-color,box-shadow] duration-[var(--dur-base)] hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-sm)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-[var(--bg-base)]">
        <Image
          src={unit.image}
          alt={`Приміщення №${unit.number}, ${COMMERCIAL_PURPOSE_LABEL[unit.purpose]}`}
          fill
          sizes="(min-width: 1024px) 32vw, (min-width: 640px) 48vw, 100vw"
          className={cn(
            'object-cover transition-transform duration-[1000ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]',
            isSold && 'opacity-60',
          )}
        />

        <span className="glass-dark absolute top-4 left-4 inline-flex h-8 items-center rounded-[var(--radius-full)] px-3.5 text-[0.75rem] tracking-[0.04em] text-[var(--text-inverse)] uppercase">
          {COMMERCIAL_PURPOSE_LABEL[unit.purpose]}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[1.0625rem] font-medium">
            <Link
              href={`/commercial/${unit.publicId}`}
              className="after:absolute after:inset-0 focus-visible:outline-none"
            >
              {formatArea(unit.area)} · {unit.floorNumber} поверх
            </Link>
          </h3>
          <span
            className={cn(
              'shrink-0 text-[0.6875rem] tracking-[0.04em] uppercase',
              isSold ? 'text-[var(--status-sold)]' : 'text-[var(--status-available)]',
            )}
          >
            {COMMERCIAL_STATUS_LABEL[unit.status]}
          </span>
        </div>

        <p className="text-[0.8125rem] text-[var(--text-muted)]">
          ЖК {unit.projectName} · {unit.buildingCode}
        </p>

        <p className="measure text-[0.875rem] text-[var(--text-secondary)]">{unit.description}</p>

        <div className="mt-auto flex items-end justify-between gap-4 border-t border-[var(--border-subtle)] pt-4">
          <span className="flex flex-col gap-0.5">
            <span className="font-display tabular text-[1.1875rem] leading-none">
              {formatPrice(unit.priceMinor)}
            </span>
            <span className="tabular text-[0.75rem] text-[var(--text-muted)]">
              {formatPricePerSquareMeter(unit.pricePerSquareMeterMinor)}
            </span>
          </span>

          <ArrowUpRight
            aria-hidden
            className="size-4 text-[var(--accent)] transition-transform duration-[var(--dur-base)] ease-[var(--ease-out-expo)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </div>
      </div>
    </article>
  );
}
