import type { ElementType, ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

type ContainerProps = {
  children: ReactNode;
  className?: string;
  as?: ElementType;
  /** `wide` — до 1680px для повноширинних сцен, `narrow` — 880px для текстових сторінок */
  size?: 'default' | 'wide' | 'narrow' | 'full';
};

const SIZES: Record<NonNullable<ContainerProps['size']>, string> = {
  default: 'max-w-[1440px]',
  wide: 'max-w-[1680px]',
  narrow: 'max-w-[880px]',
  full: 'max-w-none',
};

export function Container({
  children,
  className,
  as: Tag = 'div',
  size = 'default',
}: ContainerProps) {
  return (
    <Tag className={cn('mx-auto w-full px-[var(--container-pad)]', SIZES[size], className)}>
      {children}
    </Tag>
  );
}
