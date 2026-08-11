'use client';

import { Check, Scale } from 'lucide-react';

import { useAnalytics } from '@/components/analytics/analytics-provider';
import { useToast } from '@/components/ui/toast';
import { COMPARE_LIMIT, useCompareStore } from '@/features/apartment-comparison/store';
import { useIsMounted } from '@/lib/hooks/use-media-query';
import { cn } from '@/lib/utils/cn';
import type { ApartmentCardDto } from '@/types';

type CompareToggleProps = {
  apartment: Pick<ApartmentCardDto, 'publicId' | 'rooms' | 'area'>;
  variant?: 'icon' | 'button';
  className?: string;
};

export function CompareToggle({ apartment, variant = 'button', className }: CompareToggleProps) {
  const mounted = useIsMounted();
  const publicIds = useCompareStore((state) => state.publicIds);
  const toggle = useCompareStore((state) => state.toggle);
  const analytics = useAnalytics();
  const { push } = useToast();

  // До гідратації показуємо нейтральний стан — інакше SSR і клієнт розійдуться
  const isSelected = mounted && publicIds.includes(apartment.publicId);
  const isFull = mounted && publicIds.length >= COMPARE_LIMIT && !isSelected;

  const handleClick = () => {
    if (isFull) {
      push({
        tone: 'info',
        title: 'У порівнянні вже чотири квартири',
        description: 'Приберіть одну з них, щоб додати нову.',
      });
      return;
    }

    toggle(apartment.publicId);
    analytics.track('apartment_compare', {
      apartment: apartment.publicId,
      action: isSelected ? 'remove' : 'add',
    });
  };

  const label = isSelected ? 'Прибрати з порівняння' : 'Додати до порівняння';

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={isSelected}
        aria-label={label}
        title={label}
        className={cn(
          'inline-flex size-9 items-center justify-center rounded-[var(--radius-sm)] border transition-colors duration-[var(--dur-fast)]',
          isSelected
            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
            : 'border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]',
          className,
        )}
      >
        {isSelected ? (
          <Check className="size-4" aria-hidden />
        ) : (
          <Scale className="size-4" aria-hidden />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={isSelected}
      className={cn(
        'inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-sm)] border px-5 text-[0.875rem] transition-colors duration-[var(--dur-fast)]',
        isSelected
          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-hover)]'
          : 'border-[var(--border-strong)] hover:border-[var(--accent)] hover:text-[var(--accent)]',
        className,
      )}
    >
      {isSelected ? (
        <Check className="size-4" aria-hidden />
      ) : (
        <Scale className="size-4" aria-hidden />
      )}
      {isSelected ? 'У порівнянні' : 'До порівняння'}
    </button>
  );
}
