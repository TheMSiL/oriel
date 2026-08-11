'use client';

import { useId, type InputHTMLAttributes, type Ref, type TextareaHTMLAttributes } from 'react';

import { cn } from '@/lib/utils/cn';

const CONTROL_BASE =
  'peer w-full border-0 border-b bg-transparent pt-6 pb-2 text-[1rem] outline-none ' +
  'transition-colors duration-[var(--dur-fast)] placeholder:text-transparent ' +
  'disabled:cursor-not-allowed disabled:opacity-45';

const LABEL_BASE =
  'pointer-events-none absolute left-0 origin-left text-[var(--text-muted)] ' +
  'transition-all duration-[var(--dur-base)] ease-[var(--ease-out-expo)] ' +
  'top-6 text-[1rem] tracking-normal normal-case ' +
  'peer-focus:top-0 peer-focus:text-[0.6875rem] peer-focus:tracking-[0.16em] peer-focus:uppercase ' +
  'peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-[0.6875rem] ' +
  'peer-[:not(:placeholder-shown)]:tracking-[0.16em] peer-[:not(:placeholder-shown)]:uppercase';

type BaseProps = {
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  tone?: 'default' | 'inverse';
};

export type FormFieldProps = BaseProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, 'className'> & {
    ref?: Ref<HTMLInputElement>;
  };

export function FormField({
  label,
  error,
  hint,
  className,
  tone = 'default',
  id: providedId,
  ref,
  ...rest
}: FormFieldProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const inverse = tone === 'inverse';

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="relative">
        <input
          {...rest}
          id={id}
          ref={ref}
          placeholder=" "
          aria-invalid={error ? true : undefined}
          aria-describedby={cn(error && errorId, hint && hintId) || undefined}
          className={cn(
            CONTROL_BASE,
            inverse
              ? 'border-[var(--border-inverse)] text-[var(--text-inverse)] focus:border-[var(--text-inverse)]'
              : 'border-[var(--border-strong)] focus:border-[var(--accent)]',
            error && 'border-[var(--danger)] focus:border-[var(--danger)]',
          )}
        />
        <label
          htmlFor={id}
          className={cn(LABEL_BASE, inverse && 'text-[var(--text-inverse-muted)]')}
        >
          {label}
        </label>
      </div>

      {hint && !error ? (
        <p id={hintId} className="text-[0.75rem] text-[var(--text-muted)]">
          {hint}
        </p>
      ) : null}

      {error ? (
        <p id={errorId} role="alert" className="text-[0.75rem] text-[var(--danger)]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export type TextareaFieldProps = BaseProps &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className'> & {
    ref?: Ref<HTMLTextAreaElement>;
  };

export function TextareaField({
  label,
  error,
  hint,
  className,
  tone = 'default',
  id: providedId,
  rows = 3,
  ref,
  ...rest
}: TextareaFieldProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const inverse = tone === 'inverse';

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="relative">
        <textarea
          {...rest}
          id={id}
          ref={ref}
          rows={rows}
          placeholder=" "
          aria-invalid={error ? true : undefined}
          aria-describedby={cn(error && errorId, hint && hintId) || undefined}
          className={cn(
            CONTROL_BASE,
            'resize-none',
            inverse
              ? 'border-[var(--border-inverse)] text-[var(--text-inverse)] focus:border-[var(--text-inverse)]'
              : 'border-[var(--border-strong)] focus:border-[var(--accent)]',
            error && 'border-[var(--danger)] focus:border-[var(--danger)]',
          )}
        />
        <label
          htmlFor={id}
          className={cn(LABEL_BASE, inverse && 'text-[var(--text-inverse-muted)]')}
        >
          {label}
        </label>
      </div>

      {hint && !error ? (
        <p id={hintId} className="text-[0.75rem] text-[var(--text-muted)]">
          {hint}
        </p>
      ) : null}

      {error ? (
        <p id={errorId} role="alert" className="text-[0.75rem] text-[var(--danger)]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
