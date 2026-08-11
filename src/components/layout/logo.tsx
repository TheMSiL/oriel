import Link from 'next/link';

import { cn } from '@/lib/utils/cn';

type LogoProps = {
  /** Дескриптор DEVELOPMENT під знаком */
  withDescriptor?: boolean;
  /** `auto` успадковує колір від батька (використовується в шапці) */
  tone?: 'default' | 'inverse' | 'auto';
  className?: string;
  href?: string;
};

/**
 * Логотип суто типографічний. Літера «I» тоншим штрихом —
 * читається як вертикальний імпост вікна (див. docs/brand.md).
 */
export function Logo({
  withDescriptor = false,
  tone = 'default',
  className,
  href = '/',
}: LogoProps) {
  const wordColor =
    tone === 'inverse'
      ? 'text-[var(--text-inverse)]'
      : tone === 'auto'
        ? 'text-current'
        : 'text-[var(--text-primary)]';

  const descriptorColor =
    tone === 'inverse'
      ? 'text-[var(--text-inverse-muted)]'
      : tone === 'auto'
        ? 'text-current opacity-60'
        : 'text-[var(--text-muted)]';

  return (
    <Link
      href={href}
      aria-label="ORIEL Development — на головну"
      className={cn(
        // min-h-11 і від'ємні поля: тап-зона 44px без впливу на макет
        'group -my-3 inline-flex min-h-11 flex-col justify-center py-3 leading-none',
        'transition-opacity duration-[var(--dur-fast)] hover:opacity-80',
        className,
      )}
    >
      <span
        aria-hidden
        className={cn('font-display text-[1.125rem] font-medium tracking-[0.18em]', wordColor)}
      >
        OR<span className="font-light">I</span>EL
      </span>

      {withDescriptor ? (
        <span
          aria-hidden
          className={cn('mt-1.5 text-[0.5625rem] tracking-[0.32em]', descriptorColor)}
        >
          DEVELOPMENT
        </span>
      ) : null}
    </Link>
  );
}
