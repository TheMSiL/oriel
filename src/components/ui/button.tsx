import Link from 'next/link';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'inverse' | 'quiet';
export type ButtonSize = 'sm' | 'md' | 'lg';

const BASE =
  'relative inline-flex items-center justify-center gap-2 rounded-[var(--radius-sm)] font-medium ' +
  'transition-[background-color,color,border-color,transform] duration-[var(--dur-base)] ' +
  'ease-[var(--ease-out-expo)] disabled:pointer-events-none disabled:opacity-45 ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ' +
  'select-none whitespace-nowrap';

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] ' +
    'shadow-[var(--shadow-xs)] hover:shadow-[var(--shadow-sm)]',
  secondary:
    'border border-[var(--border-strong)] bg-transparent text-[var(--text-primary)] ' +
    'hover:border-[var(--accent)] hover:text-[var(--accent)]',
  ghost:
    'bg-transparent text-[var(--text-primary)] px-0 hover:text-[var(--accent)] ' +
    'after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:origin-left ' +
    'after:scale-x-0 after:bg-current after:transition-transform after:duration-[var(--dur-base)] ' +
    'after:ease-[var(--ease-out-expo)] hover:after:scale-x-100',
  inverse:
    'border border-[rgba(252,251,248,0.42)] bg-[rgba(252,251,248,0.10)] text-[var(--text-inverse)] ' +
    'backdrop-blur-[10px] hover:bg-[rgba(252,251,248,0.9)] hover:text-[var(--text-primary)] ' +
    'hover:border-transparent',
  quiet:
    'bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] ' +
    'hover:border-[var(--border-strong)]',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-10 px-4 text-[0.8125rem] tracking-[0.02em]',
  md: 'h-12 px-6 text-[0.875rem] tracking-[0.02em]',
  lg: 'h-14 px-8 text-[0.9375rem] tracking-[0.02em]',
};

const GHOST_SIZES: Record<ButtonSize, string> = {
  sm: 'h-10 text-[0.8125rem]',
  md: 'h-11 text-[0.875rem]',
  lg: 'h-12 text-[0.9375rem]',
};

function classesFor(variant: ButtonVariant, size: ButtonSize, className?: string) {
  return cn(
    BASE,
    VARIANTS[variant],
    variant === 'ghost' ? GHOST_SIZES[size] : SIZES[size],
    className,
  );
}

type CommonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
  className?: string;
};

type ButtonProps = CommonProps & ButtonHTMLAttributes<HTMLButtonElement>;

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button type={type} className={classesFor(variant, size, className)} {...rest}>
      {children}
    </button>
  );
}

type ButtonLinkProps = CommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
    href: string;
    prefetch?: boolean;
  };

export function ButtonLink({
  variant = 'primary',
  size = 'md',
  className,
  children,
  href,
  prefetch,
  ...rest
}: ButtonLinkProps) {
  const isExternal =
    href.startsWith('http') || href.startsWith('tel:') || href.startsWith('mailto:');

  if (isExternal) {
    return (
      <a href={href} className={classesFor(variant, size, className)} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <Link
      href={href}
      prefetch={prefetch}
      className={classesFor(variant, size, className)}
      {...rest}
    >
      {children}
    </Link>
  );
}
