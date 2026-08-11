import { cn } from '@/lib/utils/cn';
import type { ApartmentStatus } from '@/types';

export const APARTMENT_STATUS_LABEL: Record<ApartmentStatus, string> = {
  AVAILABLE: 'Вільна',
  RESERVED: 'Заброньована',
  SOLD: 'Продана',
};

export const APARTMENT_STATUS_COLOR: Record<ApartmentStatus, string> = {
  AVAILABLE: 'var(--status-available)',
  RESERVED: 'var(--status-reserved)',
  SOLD: 'var(--status-sold)',
};

const TONE: Record<ApartmentStatus, string> = {
  AVAILABLE: 'bg-[var(--status-available-soft)] text-[var(--status-available)]',
  RESERVED: 'bg-[var(--status-reserved-soft)] text-[var(--status-reserved)]',
  SOLD: 'bg-[var(--status-sold-soft)] text-[var(--status-sold)]',
};

/**
 * Статус позначається кольором **і** формою маркера —
 * щоб інформація не спиралась лише на колір.
 */
const MARKER: Record<ApartmentStatus, string> = {
  AVAILABLE: 'rounded-full',
  RESERVED: 'rounded-[1px] rotate-45',
  SOLD: 'rounded-[1px]',
};

type Props = {
  status: ApartmentStatus;
  size?: 'sm' | 'md';
  className?: string;
};

export function ApartmentStatusBadge({ status, size = 'sm', className }: Props) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 font-medium tracking-[0.04em] uppercase',
        size === 'sm' ? 'h-6 px-2.5 text-[0.6875rem]' : 'h-8 px-3.5 text-[0.75rem]',
        'rounded-[var(--radius-full)]',
        TONE[status],
        className,
      )}
    >
      <span aria-hidden className={cn('block size-[6px] bg-current', MARKER[status])} />
      {APARTMENT_STATUS_LABEL[status]}
    </span>
  );
}
