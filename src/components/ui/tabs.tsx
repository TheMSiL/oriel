'use client';

import { motion } from 'motion/react';
import { useId, useRef, useState, type ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

export type TabItem = {
  value: string;
  label: string;
  badge?: string | number;
  content: ReactNode;
};

type TabsProps = {
  items: TabItem[];
  defaultValue?: string;
  className?: string;
  /** `line` — підкреслення, `pill` — заливка (для фільтрів категорій) */
  variant?: 'line' | 'pill';
  onChange?: (value: string) => void;
};

export function Tabs({ items, defaultValue, className, variant = 'line', onChange }: TabsProps) {
  const baseId = useId();
  const first = items[0];
  const [active, setActive] = useState(defaultValue ?? first?.value ?? '');
  const listRef = useRef<HTMLDivElement>(null);

  if (items.length === 0) return null;

  const select = (value: string) => {
    setActive(value);
    onChange?.(value);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const currentIndex = items.findIndex((item) => item.value === active);
    if (currentIndex === -1) return;

    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % items.length;
    if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + items.length) % items.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = items.length - 1;

    if (nextIndex === null) return;

    event.preventDefault();
    const next = items[nextIndex];
    if (!next) return;

    select(next.value);
    listRef.current?.querySelector<HTMLButtonElement>(`[data-value="${next.value}"]`)?.focus();
  };

  const activeItem = items.find((item) => item.value === active) ?? first;

  return (
    <div className={className}>
      <div
        ref={listRef}
        role="tablist"
        onKeyDown={handleKeyDown}
        className={cn(
          'no-scrollbar flex gap-1 overflow-x-auto',
          variant === 'line' && 'border-b border-[var(--border-subtle)]',
          variant === 'pill' && 'gap-2',
        )}
      >
        {items.map((item) => {
          const isActive = item.value === active;

          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              data-value={item.value}
              id={`${baseId}-tab-${item.value}`}
              aria-selected={isActive}
              aria-controls={`${baseId}-panel-${item.value}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => select(item.value)}
              className={cn(
                'relative inline-flex h-11 shrink-0 items-center gap-2 px-4 text-[0.875rem] whitespace-nowrap transition-colors duration-[var(--dur-fast)]',
                variant === 'pill' &&
                  'rounded-[var(--radius-full)] border border-[var(--border-subtle)]',
                isActive
                  ? variant === 'pill'
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                    : 'text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
              )}
            >
              {item.label}
              {item.badge !== undefined ? (
                <span className="tabular text-[0.75rem] opacity-70">{item.badge}</span>
              ) : null}

              {variant === 'line' && isActive ? (
                <motion.span
                  layoutId={`${baseId}-underline`}
                  className="absolute inset-x-0 -bottom-px h-[2px] bg-[var(--accent)]"
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                />
              ) : null}
            </button>
          );
        })}
      </div>

      {activeItem ? (
        <div
          role="tabpanel"
          id={`${baseId}-panel-${activeItem.value}`}
          aria-labelledby={`${baseId}-tab-${activeItem.value}`}
          tabIndex={0}
          className="pt-8 focus-visible:outline-none"
        >
          {activeItem.content}
        </div>
      ) : null}
    </div>
  );
}
