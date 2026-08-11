'use client';

import { Check } from 'lucide-react';
import { useId } from 'react';

import { cn } from '@/lib/utils/cn';

type CheckboxProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  /** Кількість результатів для цього значення фільтра */
  count?: number;
  disabled?: boolean;
  name?: string;
  className?: string;
};

export function Checkbox({
  checked,
  onChange,
  label,
  count,
  disabled = false,
  name,
  className,
}: CheckboxProps) {
  const id = useId();

  return (
    <label
      htmlFor={id}
      className={cn(
        'group flex min-h-11 cursor-pointer items-center gap-3 py-1 select-none',
        disabled && 'cursor-not-allowed opacity-45',
        className,
      )}
    >
      <input
        id={id}
        name={name}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        className="peer sr-only"
      />

      <span
        aria-hidden
        className={cn(
          'inline-flex size-[20px] shrink-0 items-center justify-center rounded-[var(--radius-xs)] border transition-all duration-[var(--dur-fast)]',
          checked
            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
            : 'border-[var(--border-strong)] bg-transparent group-hover:border-[var(--accent)]',
          'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--accent)]',
        )}
      >
        <Check
          className={cn(
            'size-3.5 transition-[opacity,transform] duration-[var(--dur-fast)]',
            checked ? 'scale-100 opacity-100' : 'scale-75 opacity-0',
          )}
          strokeWidth={3}
        />
      </span>

      <span className="flex flex-1 items-baseline justify-between gap-3 text-[0.9375rem]">
        <span>{label}</span>
        {count !== undefined ? (
          <span className="tabular text-[0.8125rem] text-[var(--text-muted)]">{count}</span>
        ) : null}
      </span>
    </label>
  );
}
