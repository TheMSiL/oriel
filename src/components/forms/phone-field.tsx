'use client';

import type { Ref } from 'react';

import { FormField, type FormFieldProps } from '@/components/forms/form-field';

/** Приводить будь-який ввід до маски +38 (0XX) XXX-XX-XX. */
export function maskUaPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  const withoutCode = digits.startsWith('380')
    ? digits.slice(3)
    : digits.startsWith('38')
      ? digits.slice(2)
      : digits;

  const body = withoutCode.slice(0, 10);

  if (body.length === 0) return '';

  const parts = [
    '+38 (',
    body.slice(0, 3),
    body.length > 3 ? ') ' : '',
    body.slice(3, 6),
    body.length > 6 ? '-' : '',
    body.slice(6, 8),
    body.length > 8 ? '-' : '',
    body.slice(8, 10),
  ];

  return parts.join('');
}

/** Нормалізує до E.164: +380671234567 */
export function normalizeUaPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  const body = digits.startsWith('380')
    ? digits.slice(3)
    : digits.startsWith('38')
      ? digits.slice(2)
      : digits;

  return `+380${body.slice(0, 10).replace(/^0/, '')}`;
}

type PhoneFieldProps = Omit<FormFieldProps, 'type' | 'inputMode'> & {
  onValueChange?: (value: string) => void;
  ref?: Ref<HTMLInputElement>;
};

export function PhoneField({ onChange, onValueChange, ref, ...rest }: PhoneFieldProps) {
  return (
    <FormField
      {...rest}
      ref={ref}
      type="tel"
      inputMode="tel"
      autoComplete="tel"
      onChange={(event) => {
        const masked = maskUaPhone(event.target.value);
        event.target.value = masked;
        onValueChange?.(masked);
        onChange?.(event);
      }}
    />
  );
}
