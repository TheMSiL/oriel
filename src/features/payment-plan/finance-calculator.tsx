'use client';

import { Info } from 'lucide-react';
import { useEffect, useState } from 'react';

import { useAnalytics } from '@/components/analytics/analytics-provider';
import { LeadFormDialog } from '@/components/forms/lead-form-dialog';
import { RangeSlider } from '@/components/ui/range-slider';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { MORTGAGE_LIMITS, MORTGAGE_PROGRAMS, type MortgageResult } from '@/lib/finance/mortgage';
import {
  FREQUENCY_LABEL,
  PAYMENT_FREQUENCIES,
  PAYMENT_PLAN_LIMITS,
  type PaymentFrequency,
  type PaymentPlanResult,
} from '@/lib/finance/payment-plan';
import { cn } from '@/lib/utils/cn';
import { formatPrice, plural } from '@/lib/utils/format';

type Mode = 'installments' | 'mortgage';

type FinanceCalculatorProps = {
  apartmentPublicId: string;
  priceMinor: number;
};

/**
 * Калькулятор розтермінування та іпотеки.
 *
 * Усі розрахунки виконує сервер — компонент лише збирає параметри й показує
 * результат. Ціна теж береться з бази за ідентифікатором квартири.
 */
export function FinanceCalculator({ apartmentPublicId, priceMinor }: FinanceCalculatorProps) {
  const analytics = useAnalytics();
  const [mode, setMode] = useState<Mode>('installments');

  const [downPaymentPercent, setDownPaymentPercent] = useState(30);
  const [months, setMonths] = useState(18);
  const [frequency, setFrequency] = useState<PaymentFrequency>('monthly');

  const [programId, setProgramId] = useState<string>(MORTGAGE_PROGRAMS[0].id);
  const [years, setYears] = useState(10);

  const [plan, setPlan] = useState<PaymentPlanResult | null>(null);
  const [mortgage, setMortgage] = useState<MortgageResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const program = MORTGAGE_PROGRAMS.find((item) => item.id === programId) ?? MORTGAGE_PROGRAMS[0];

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setPending(true);
      setError(null);

      const request =
        mode === 'installments'
          ? {
              url: '/api/payment-plan',
              body: { apartmentId: apartmentPublicId, downPaymentPercent, months, frequency },
            }
          : {
              url: '/api/mortgage',
              body: {
                apartmentId: apartmentPublicId,
                downPaymentPercent: Math.max(downPaymentPercent, program.minDownPercent),
                annualRatePercent: program.ratePercent,
                years,
              },
            };

      fetch(request.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request.body),
        signal: controller.signal,
      })
        .then((response) =>
          response.ok ? response.json() : Promise.reject(new Error(String(response.status))),
        )
        .then((data: { result: PaymentPlanResult | MortgageResult }) => {
          if (mode === 'installments') {
            setPlan(data.result as PaymentPlanResult);
            analytics.track('payment_plan_calculated', {
              apartment: apartmentPublicId,
              downPaymentPercent,
              months,
            });
          } else {
            setMortgage(data.result as MortgageResult);
            analytics.track('mortgage_calculated', {
              apartment: apartmentPublicId,
              program: program.id,
              years,
            });
          }
          setPending(false);
        })
        .catch((cause: unknown) => {
          if (cause instanceof Error && cause.name === 'AbortError') return;
          setError('Не вдалося виконати розрахунок. Спробуйте ще раз.');
          setPending(false);
        });
    }, 300);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [mode, apartmentPublicId, downPaymentPercent, months, frequency, years, program, analytics]);

  return (
    <section
      aria-labelledby="finance-title"
      className="flex flex-col gap-8 border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 lg:p-8"
    >
      <header className="flex flex-col gap-5">
        <h2 id="finance-title" className="type-h3">
          Розрахувати платежі
        </h2>

        <div role="tablist" aria-label="Спосіб придбання" className="flex gap-2">
          {(
            [
              { id: 'installments' as const, label: 'Розтермінування' },
              { id: 'mortgage' as const, label: 'Іпотека' },
            ] satisfies { id: Mode; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mode === tab.id}
              onClick={() => setMode(tab.id)}
              className={cn(
                'inline-flex h-11 items-center rounded-[var(--radius-full)] border px-5 text-[0.875rem] transition-colors duration-[var(--dur-fast)]',
                mode === tab.id
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : 'border-[var(--border-subtle)] hover:border-[var(--accent)]',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <div className="flex flex-col gap-6">
        <RangeSlider
          label="Перший внесок"
          min={
            mode === 'mortgage'
              ? Math.max(MORTGAGE_LIMITS.minDownPaymentPercent, program.minDownPercent)
              : PAYMENT_PLAN_LIMITS.minDownPaymentPercent
          }
          max={PAYMENT_PLAN_LIMITS.maxDownPaymentPercent}
          step={5}
          value={[downPaymentPercent, downPaymentPercent]}
          formatValue={(value) => `${value}% · ${formatPrice((priceMinor * value) / 100)}`}
          onChange={([from]) => setDownPaymentPercent(from)}
        />

        {mode === 'installments' ? (
          <>
            <RangeSlider
              label="Строк розтермінування"
              min={PAYMENT_PLAN_LIMITS.minMonths}
              max={PAYMENT_PLAN_LIMITS.maxMonths}
              step={3}
              value={[months, months]}
              formatValue={(value) => `${value} ${plural(value, ['місяць', 'місяці', 'місяців'])}`}
              onChange={([from]) => setMonths(from)}
            />

            <Select
              label="Частота платежів"
              value={frequency}
              onChange={(value) => setFrequency(value as PaymentFrequency)}
              options={PAYMENT_FREQUENCIES.map((item) => ({
                value: item,
                label: FREQUENCY_LABEL[item],
              }))}
            />
          </>
        ) : (
          <>
            <Select
              label="Програма"
              value={programId}
              onChange={setProgramId}
              options={MORTGAGE_PROGRAMS.map((item) => ({
                value: item.id,
                label: `${item.label} — ${item.ratePercent}%`,
              }))}
            />

            <RangeSlider
              label="Строк кредиту"
              min={MORTGAGE_LIMITS.minYears}
              max={MORTGAGE_LIMITS.maxYears}
              step={1}
              value={[years, years]}
              formatValue={(value) => `${value} ${plural(value, ['рік', 'роки', 'років'])}`}
              onChange={([from]) => setYears(from)}
            />
          </>
        )}
      </div>

      <div
        aria-live="polite"
        className="flex flex-col gap-4 border-t border-[var(--border-subtle)] pt-6"
      >
        {error ? (
          <p role="alert" className="text-[0.9375rem] text-[var(--danger)]">
            {error}
          </p>
        ) : null}

        {mode === 'installments' ? (
          plan && !error ? (
            <ResultGrid
              pending={pending}
              rows={[
                { label: 'Вартість квартири', value: formatPrice(plan.priceMinor) },
                {
                  label: `Перший внесок · ${plan.downPaymentPercent}%`,
                  value: formatPrice(plan.downPaymentMinor),
                },
                { label: 'Залишок', value: formatPrice(plan.remainderMinor) },
                {
                  label: `${FREQUENCY_LABEL[plan.frequency]} · ${plan.installmentsCount} ${plural(plan.installmentsCount, ['платіж', 'платежі', 'платежів'])}`,
                  value: formatPrice(plan.installmentMinor),
                  highlight: true,
                },
                { label: 'Фінальний платіж', value: formatPrice(plan.finalPaymentMinor) },
              ]}
            />
          ) : (
            <ResultSkeleton />
          )
        ) : mortgage && !error ? (
          <ResultGrid
            pending={pending}
            rows={[
              { label: 'Вартість квартири', value: formatPrice(mortgage.priceMinor) },
              {
                label: `Перший внесок · ${mortgage.downPaymentPercent}%`,
                value: formatPrice(mortgage.downPaymentMinor),
              },
              { label: 'Сума кредиту', value: formatPrice(mortgage.loanMinor) },
              {
                label: `Щомісячний платіж · ${mortgage.annualRatePercent}% на ${mortgage.years} ${plural(mortgage.years, ['рік', 'роки', 'років'])}`,
                value: formatPrice(mortgage.monthlyPaymentMinor),
                highlight: true,
              },
              { label: 'Переплата', value: formatPrice(mortgage.overpaymentMinor) },
            ]}
          />
        ) : (
          <ResultSkeleton />
        )}
      </div>

      {mode === 'mortgage' ? (
        <p className="flex gap-2.5 rounded-[var(--radius-sm)] bg-[var(--bg-alt)] p-4 text-[0.8125rem] text-[var(--text-secondary)]">
          <Info className="mt-0.5 size-4 shrink-0 text-[var(--text-muted)]" aria-hidden />
          Розрахунок інформаційний і не є пропозицією банку. Остаточні умови залежать від
          страхування, комісій і рішення кредитного комітету.
        </p>
      ) : (
        <p className="flex gap-2.5 rounded-[var(--radius-sm)] bg-[var(--bg-alt)] p-4 text-[0.8125rem] text-[var(--text-secondary)]">
          <Info className="mt-0.5 size-4 shrink-0 text-[var(--text-muted)]" aria-hidden />
          Розтермінування без подорожчання: вартість квадратного метра фіксується в договорі й не
          переглядається протягом строку.
        </p>
      )}

      <LeadFormDialog
        trigger="Отримати умови від менеджера"
        title="Індивідуальні умови"
        description={
          mode === 'installments'
            ? 'Надішлемо графік платежів під ваш перший внесок і строк.'
            : 'Підберемо банк і програму під ваші вхідні дані.'
        }
        type="PAYMENT_PLAN"
        source={mode === 'installments' ? 'calculator-installments' : 'calculator-mortgage'}
        apartmentPublicId={apartmentPublicId}
        submitLabel="Надіслати запит"
      />
    </section>
  );
}

function ResultGrid({
  rows,
  pending,
}: {
  rows: { label: string; value: string; highlight?: boolean }[];
  pending: boolean;
}) {
  return (
    <dl className={cn('flex flex-col transition-opacity', pending && 'opacity-55')}>
      {rows.map((row) => (
        <div
          key={row.label}
          className={cn(
            'flex items-baseline justify-between gap-4 border-b border-[var(--border-subtle)] py-3 last:border-b-0',
            row.highlight && 'border-none bg-[var(--accent-soft)] px-4 py-4',
          )}
        >
          <dt
            className={cn(
              'text-[0.875rem] text-[var(--text-secondary)]',
              row.highlight && 'font-medium text-[var(--accent-hover)]',
            )}
          >
            {row.label}
          </dt>
          <dd
            className={cn(
              'tabular text-right text-[0.9375rem]',
              row.highlight && 'font-display text-[1.375rem] text-[var(--accent-hover)]',
            )}
          >
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function ResultSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {[0, 1, 2, 3, 4].map((index) => (
        <Skeleton key={index} className="h-10 w-full" />
      ))}
    </div>
  );
}
