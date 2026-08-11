import type { ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

type EmptyStateProps = {
  title: string;
  description: string;
  /** Наступна дія обов'язкова: порожній стан не буває глухим кутом */
  action: ReactNode;
  secondaryAction?: ReactNode;
  icon?: ReactNode;
  className?: string;
};

export function EmptyState({
  title,
  description,
  action,
  secondaryAction,
  icon,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-6 border border-dashed border-[var(--border-strong)] ' +
          'bg-[var(--bg-elevated)] px-6 py-11 text-center sm:py-11',
        className,
      )}
    >
      {icon ? <div className="text-[var(--text-muted)]">{icon}</div> : null}
      <div className="flex max-w-[46ch] flex-col gap-3">
        <h3 className="type-h3">{title}</h3>
        <p className="text-[var(--text-secondary)]">{description}</p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-4">
        {action}
        {secondaryAction}
      </div>
    </div>
  );
}
