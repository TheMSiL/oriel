/**
 * Орієнтовний іпотечний розрахунок за ануїтетною схемою.
 *
 * Це інформаційна оцінка, а не пропозиція банку: реальні умови залежать
 * від страхування, комісій та рішення кредитного комітету. Дисклеймер
 * обов'язково показується поруч із результатом.
 */

export const MORTGAGE_LIMITS = {
  minDownPaymentPercent: 20,
  maxDownPaymentPercent: 90,
  minYears: 1,
  maxYears: 20,
  minRatePercent: 1,
  maxRatePercent: 30,
} as const;

export type MortgageInput = {
  /** Вартість квартири в копійках */
  priceMinor: number;
  downPaymentPercent: number;
  /** Річна ставка у відсотках */
  annualRatePercent: number;
  years: number;
};

export type MortgageResult = {
  priceMinor: number;
  downPaymentMinor: number;
  downPaymentPercent: number;
  loanMinor: number;
  monthlyPaymentMinor: number;
  totalPaidMinor: number;
  overpaymentMinor: number;
  annualRatePercent: number;
  years: number;
  months: number;
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function calculateMortgage(input: MortgageInput): MortgageResult {
  const priceMinor = Math.max(0, Math.round(input.priceMinor));

  const downPaymentPercent = clamp(
    Math.round(input.downPaymentPercent),
    MORTGAGE_LIMITS.minDownPaymentPercent,
    MORTGAGE_LIMITS.maxDownPaymentPercent,
  );

  const years = clamp(Math.round(input.years), MORTGAGE_LIMITS.minYears, MORTGAGE_LIMITS.maxYears);

  const annualRatePercent = clamp(
    Number(input.annualRatePercent.toFixed(2)),
    MORTGAGE_LIMITS.minRatePercent,
    MORTGAGE_LIMITS.maxRatePercent,
  );

  const downPaymentMinor = Math.round((priceMinor * downPaymentPercent) / 100);
  const loanMinor = priceMinor - downPaymentMinor;
  const months = years * 12;
  const monthlyRate = annualRatePercent / 100 / 12;

  // Ануїтет: P × i / (1 − (1 + i)^−n). При нульовій ставці — просто рівні частки.
  const monthlyPaymentMinor =
    monthlyRate === 0
      ? Math.round(loanMinor / months)
      : Math.round((loanMinor * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months)));

  const totalPaidMinor = monthlyPaymentMinor * months;

  return {
    priceMinor,
    downPaymentMinor,
    downPaymentPercent,
    loanMinor,
    monthlyPaymentMinor,
    totalPaidMinor,
    overpaymentMinor: Math.max(0, totalPaidMinor - loanMinor),
    annualRatePercent,
    years,
    months,
  };
}

/** Партнерські програми банків — демонстраційні дані. */
export const MORTGAGE_PROGRAMS = [
  { id: 'standard', label: 'Базова програма', ratePercent: 16.9, minDownPercent: 30 },
  { id: 'partner', label: 'Партнерська ставка', ratePercent: 12.5, minDownPercent: 40 },
  { id: 'state', label: 'Державна підтримка', ratePercent: 7, minDownPercent: 20 },
] as const;
