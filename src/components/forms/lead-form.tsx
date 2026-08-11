'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Loader2 } from 'lucide-react';
import { useEffect, useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';

import { useAnalytics } from '@/components/analytics/analytics-provider';
import { FormField, TextareaField } from '@/components/forms/form-field';
import { PhoneField } from '@/components/forms/phone-field';
import { Button } from '@/components/ui/button';
import { submitLead } from '@/server/actions/lead';
import { leadFormSchema, type LeadFormValues, type LeadTypeValue } from '@/server/validators/lead';
import { cn } from '@/lib/utils/cn';

export type LeadFormProps = {
  type: LeadTypeValue;
  /** Звідки прийшла заявка — потрапляє в аналітику */
  source: string;
  apartmentPublicId?: string;
  projectSlug?: string;
  commercialPublicId?: string;
  /** Підпис під кнопкою, якщо потрібен контекст */
  note?: string;
  submitLabel?: string;
  className?: string;
  onSuccess?: () => void;
};

const ANALYTICS_EVENT: Partial<Record<LeadTypeValue, 'viewing_request' | 'callback_request'>> = {
  VIEWING: 'viewing_request',
  CALLBACK: 'callback_request',
};

export function LeadForm({
  type,
  source,
  apartmentPublicId,
  projectSlug,
  commercialPublicId,
  note,
  submitLabel = 'Надіслати заявку',
  className,
  onSuccess,
}: LeadFormProps) {
  const analytics = useAnalytics();
  const [pending, startTransition] = useTransition();
  const [reference, setReference] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: { name: '', phone: '', email: '', comment: '', consent: false, website: '' },
  });

  // Час відкриття форми фіксуємо після монтування: читати `Date.now()`
  // під час рендеру не можна — це нечиста функція
  useEffect(() => {
    setValue('startedAt', Date.now());
  }, [setValue]);

  const onSubmit = handleSubmit((values) => {
    setServerError(null);

    startTransition(async () => {
      // UTM і адресу читаємо в момент відправки з `window`, а не через
      // `useSearchParams`: цей хук вимикає статичний пререндер сторінки
      const query = new URLSearchParams(window.location.search);

      const result = await submitLead({
        ...values,
        type,
        source,
        apartmentPublicId: apartmentPublicId ?? '',
        projectSlug: projectSlug ?? '',
        commercialPublicId: commercialPublicId ?? '',
        pageUrl: `${window.location.pathname}${window.location.search}`,
        referrer: document.referrer,
        utmSource: query.get('utm_source') ?? '',
        utmMedium: query.get('utm_medium') ?? '',
        utmCampaign: query.get('utm_campaign') ?? '',
        utmContent: query.get('utm_content') ?? '',
        utmTerm: query.get('utm_term') ?? '',
      });

      if (!result.ok) {
        setServerError(result.error);

        for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
          setError(field as keyof LeadFormValues, { type: 'server', message });
        }
        return;
      }

      setReference(result.reference);
      analytics.track('lead_submit', { type, source });

      const extra = ANALYTICS_EVENT[type];
      if (extra) analytics.track(extra, { source });

      onSuccess?.();
    });
  });

  if (reference) {
    return (
      <div
        role="status"
        className={cn(
          'flex flex-col items-center gap-4 border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-6 py-12 text-center',
          className,
        )}
      >
        <span
          aria-hidden
          className="inline-flex size-14 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-hover)]"
        >
          <Check className="size-6" />
        </span>

        <div className="flex max-w-[42ch] flex-col gap-2">
          <p className="type-h3">Заявку прийнято</p>
          <p className="text-[var(--text-secondary)]">
            Консультант зателефонує протягом робочого дня. Номер звернення —{' '}
            <span className="tabular font-medium text-[var(--text-primary)]">{reference}</span>.
          </p>
        </div>

        <p className="max-w-[46ch] text-[0.75rem] text-[var(--text-muted)]">
          Це демонстраційний проєкт: заявка не зберігається й нікуди не надсилається.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className={cn('flex flex-col gap-6', className)}>
      <div className="flex flex-col gap-5">
        <FormField
          label="Ваше імʼя"
          autoComplete="name"
          error={errors.name?.message}
          {...register('name')}
        />

        <PhoneField
          label="Телефон"
          error={errors.phone?.message}
          hint="Зателефонуємо у робочі години"
          {...register('phone')}
        />

        <FormField
          label="Пошта (не обовʼязково)"
          type="email"
          inputMode="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />

        <TextareaField
          label="Коментар (не обовʼязково)"
          rows={3}
          error={errors.comment?.message}
          {...register('comment')}
        />
      </div>

      {/* Honeypot: приховане від людей поле */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`website-${source}`}>Не заповнюйте це поле</label>
        <input
          id={`website-${source}`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register('website')}
        />
      </div>

      <label className="flex cursor-pointer items-start gap-3 text-[0.8125rem] text-[var(--text-secondary)]">
        <input
          type="checkbox"
          className="mt-0.5 size-[18px] shrink-0 accent-[var(--accent)]"
          aria-invalid={errors.consent ? true : undefined}
          {...register('consent')}
        />
        <span>
          Погоджуюсь на обробку персональних даних відповідно до{' '}
          <a href="/privacy" className="text-[var(--accent)] underline underline-offset-2">
            політики конфіденційності
          </a>
        </span>
      </label>

      {errors.consent ? (
        <p role="alert" className="-mt-3 text-[0.75rem] text-[var(--danger)]">
          {errors.consent.message}
        </p>
      ) : null}

      {serverError ? (
        <p role="alert" className="text-[0.875rem] text-[var(--danger)]">
          {serverError}
        </p>
      ) : null}

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden />
            Надсилаємо…
          </>
        ) : (
          submitLabel
        )}
      </Button>

      {note ? <p className="text-[0.75rem] text-[var(--text-muted)]">{note}</p> : null}
    </form>
  );
}
