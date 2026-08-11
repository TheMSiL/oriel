import { cn } from '@/lib/utils/cn';
import { formatPrice, formatPricePerSquareMeter, formatPriceShort } from '@/lib/utils/format';

type PriceProps = {
  /** Ціна у мінімальних одиницях (копійках) */
  minor: number;
  variant?: 'full' | 'short';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  perSquareMeterMinor?: number;
  tone?: 'default' | 'inverse' | 'muted';
  className?: string;
};

const SIZES = {
  sm: 'text-[0.9375rem]',
  md: 'text-[1.125rem]',
  lg: 'text-[1.5rem]',
  xl: 'text-[clamp(1.75rem,3vw,2.5rem)]',
} as const;

const TONES = {
  default: 'text-[var(--text-primary)]',
  inverse: 'text-[var(--text-inverse)]',
  muted: 'text-[var(--text-secondary)]',
} as const;

export function Price({
  minor,
  variant = 'full',
  size = 'md',
  perSquareMeterMinor,
  tone = 'default',
  className,
}: PriceProps) {
  return (
    <span className={cn('flex flex-col gap-1', className)}>
      <span
        className={cn(
          'font-display tabular leading-none tracking-[-0.02em]',
          SIZES[size],
          TONES[tone],
        )}
      >
        {variant === 'short' ? formatPriceShort(minor) : formatPrice(minor)}
      </span>
      {perSquareMeterMinor !== undefined ? (
        <span className="tabular text-[0.8125rem] text-[var(--text-muted)]">
          {formatPricePerSquareMeter(perSquareMeterMinor)}
        </span>
      ) : null}
    </span>
  );
}
