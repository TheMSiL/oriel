'use client';

import Link from 'next/link';
import { ChevronRight, RotateCcw } from 'lucide-react';

import { useSelectorNavigation } from '@/features/apartment-selector/use-selector-navigation';
import { cn } from '@/lib/utils/cn';
import type { BuildingDto, SectionDto } from '@/types';

type SelectorStepsProps = {
  building: BuildingDto | null;
  section: SectionDto | null;
  floorNumber: number | null;
  className?: string;
};

/**
 * Ланцюжок кроків вибору. Кожен крок — посилання назад на свій рівень,
 * тому користувач не мусить користуватися кнопкою браузера.
 */
export function SelectorSteps({ building, section, floorNumber, className }: SelectorStepsProps) {
  const { buildHref } = useSelectorNavigation();

  const steps = [
    { label: 'Будинок', value: building?.name ?? null, href: buildHref({ building: null }) },
    { label: 'Секція', value: section?.name ?? null, href: buildHref({ section: null }) },
    {
      label: 'Поверх',
      value: floorNumber ? `${floorNumber} поверх` : null,
      href: buildHref({ floor: null }),
    },
  ];

  const anySelected = steps.some((step) => step.value !== null);

  return (
    <nav
      aria-label="Кроки вибору квартири"
      className={cn('flex flex-wrap items-center gap-3', className)}
    >
      <ol className="flex flex-wrap items-center gap-1">
        {steps.map((step, index) => {
          const isDone = step.value !== null;
          const isCurrent = !isDone && (index === 0 || steps[index - 1]?.value !== null);

          return (
            <li key={step.label} className="flex items-center gap-1">
              {index > 0 ? (
                <ChevronRight className="size-3.5 text-[var(--text-muted)]" aria-hidden />
              ) : null}

              {isDone ? (
                <Link
                  href={step.href}
                  className="inline-flex h-9 items-center gap-2 rounded-[var(--radius-full)] bg-[var(--accent-soft)] px-4 text-[0.8125rem] text-[var(--accent-hover)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)]"
                >
                  <span className="text-[0.6875rem] tracking-[0.1em] uppercase opacity-70">
                    {step.label}
                  </span>
                  {step.value}
                </Link>
              ) : (
                <span
                  aria-current={isCurrent ? 'step' : undefined}
                  className={cn(
                    'inline-flex h-9 items-center rounded-[var(--radius-full)] border px-4 text-[0.8125rem]',
                    isCurrent
                      ? 'border-[var(--accent)] text-[var(--accent)]'
                      : 'border-[var(--border-subtle)] text-[var(--text-muted)]',
                  )}
                >
                  {step.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>

      {anySelected ? (
        <Link
          href={buildHref({ building: null })}
          className="inline-flex h-9 items-center gap-1.5 px-2 text-[0.8125rem] text-[var(--text-muted)] underline underline-offset-4 transition-colors hover:text-[var(--accent)]"
        >
          <RotateCcw className="size-3.5" aria-hidden />
          Почати спочатку
        </Link>
      ) : null}
    </nav>
  );
}
