'use client';

import { ChevronDown } from 'lucide-react';
import { useId } from 'react';

import { cn } from '@/lib/utils/cn';

export type SelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

type SelectProps = {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  label?: string;
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  className?: string;
  /** Компактний вигляд для панелей фільтрів */
  size?: 'sm' | 'md';
};

/**
 * Обгортка над нативним `<select>`: повна доступність і мобільний
 * системний пікер безкоштовно, візуально — у мові проєкту.
 */
export function Select({
  value,
  onChange,
  options,
  label,
  placeholder,
  name,
  disabled = false,
  className,
  size = 'md',
}: SelectProps) {
  const id = useId();

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {label ? (
        <label htmlFor={id} className="eyebrow">
          {label}
        </label>
      ) : null}

      <div className="relative">
        <select
          id={id}
          name={name}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          className={cn(
            'w-full appearance-none border border-[var(--border-subtle)] bg-[var(--bg-elevated)] pr-10 pl-4',
            'rounded-[var(--radius-sm)] transition-colors duration-[var(--dur-fast)]',
            'hover:border-[var(--border-strong)] focus-visible:border-[var(--accent)]',
            'disabled:cursor-not-allowed disabled:opacity-45',
            size === 'sm' ? 'h-11 text-[0.875rem]' : 'h-12 text-[0.9375rem]',
          )}
        >
          {placeholder ? <option value="">{placeholder}</option> : null}
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>

        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-[var(--text-muted)]"
        />
      </div>
    </div>
  );
}
