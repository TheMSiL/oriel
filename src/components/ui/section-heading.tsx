import type { ReactNode } from 'react';

import { Reveal } from '@/components/motion/reveal';
import { cn } from '@/lib/utils/cn';

type SectionHeadingProps = {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  align?: 'left' | 'center';
  tone?: 'default' | 'inverse';
  /** `h1` — коли заголовок є назвою сторінки. На сторінці він має бути один. */
  level?: 'h1' | 'h2' | 'h3';
  className?: string;
};

const LEVEL_SIZE: Record<'h1' | 'h2' | 'h3', string> = {
  h1: 'type-display',
  h2: 'type-display',
  h3: 'type-h2',
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = 'left',
  tone = 'default',
  level = 'h2',
  className,
}: SectionHeadingProps) {
  const Tag = level;
  const inverse = tone === 'inverse';

  return (
    <div
      className={cn(
        'flex w-full flex-col gap-6',
        align === 'center' ? 'items-center text-center' : 'items-start',
        action && 'lg:flex-row lg:items-end lg:justify-between lg:gap-12',
        className,
      )}
    >
      <div className={cn('flex flex-col gap-4', align === 'center' && 'items-center')}>
        {eyebrow ? (
          <Reveal>
            <span className={cn('eyebrow block', inverse && 'text-[var(--text-inverse-muted)]')}>
              {eyebrow}
            </span>
          </Reveal>
        ) : null}

        <Reveal delay={0.06}>
          <Tag
            className={cn(
              LEVEL_SIZE[level],
              inverse ? 'text-[var(--text-inverse)]' : 'text-[var(--text-primary)]',
              'max-w-[28ch]',
              align === 'center' && 'mx-auto',
            )}
          >
            {title}
          </Tag>
        </Reveal>

        {description ? (
          <Reveal delay={0.12}>
            <div
              className={cn(
                'type-lead measure',
                inverse ? 'text-[var(--text-inverse-muted)]' : 'text-[var(--text-secondary)]',
              )}
            >
              {description}
            </div>
          </Reveal>
        ) : null}
      </div>

      {action ? (
        <Reveal delay={0.18}>
          <div className="shrink-0">{action}</div>
        </Reveal>
      ) : null}
    </div>
  );
}
