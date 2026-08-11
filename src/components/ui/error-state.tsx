'use client';

import { RotateCcw } from 'lucide-react';

import { Button, ButtonLink } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';

type ErrorStateProps = {
  title?: string;
  description?: string;
  onRetry?: () => void;
  homeHref?: string;
  className?: string;
};

export function ErrorState({
  title = 'Щось пішло не так',
  description = 'Дані тимчасово недоступні. Спробуйте оновити блок або поверніться пізніше.',
  onRetry,
  homeHref,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center gap-6 border border-[var(--border-subtle)] ' +
          'bg-[var(--bg-elevated)] px-6 py-11 text-center',
        className,
      )}
    >
      <div className="flex max-w-[46ch] flex-col gap-3">
        <h3 className="type-h3">{title}</h3>
        <p className="text-[var(--text-secondary)]">{description}</p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-4">
        {onRetry ? (
          <Button variant="secondary" onClick={onRetry}>
            <RotateCcw className="size-4" aria-hidden />
            Спробувати ще раз
          </Button>
        ) : null}
        {homeHref ? (
          <ButtonLink href={homeHref} variant="ghost">
            Повернутись
          </ButtonLink>
        ) : null}
      </div>
    </div>
  );
}
