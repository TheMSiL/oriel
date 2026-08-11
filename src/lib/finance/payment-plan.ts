/**
 * Розрахунок розтермінування.
 *
 * Усі суми — у копійках (цілі числа). Жодних float-операцій над грошима:
 * залишок від ділення не «розчиняється», а додається до фінального платежу,
 * тому сума графіка завжди точно дорівнює вартості квартири.
 */

export const PAYMENT_FREQUENCIES = ['monthly', 'quarterly'] as const;
export type PaymentFrequency = (typeof PAYMENT_FREQUENCIES)[number];

export const PAYMENT_PLAN_LIMITS = {
  minDownPaymentPercent: 20,
  maxDownPaymentPercent: 90,
  minMonths: 6,
  maxMonths: 30,
} as const;

export type PaymentPlanInput = {
  /** Вартість квартири в копійках */
  priceMinor: number;
  /** Перший внесок у відсотках від вартості */
  downPaymentPercent: number;
  /** Строк розтермінування в місяцях */
  months: number;
  frequency: PaymentFrequency;
};

export type PaymentPlanEntry = {
  index: number;
  /** Зсув від дати договору в місяцях */
  monthOffset: number;
  amountMinor: number;
  /** Залишок після цього платежу */
  balanceMinor: number;
};

export type PaymentPlanResult = {
  priceMinor: number;
  downPaymentMinor: number;
  downPaymentPercent: number;
  remainderMinor: number;
  /** Регулярний платіж */
  installmentMinor: number;
  installmentsCount: number;
  /** Останній платіж — регулярний плюс залишок від округлення */
  finalPaymentMinor: number;
  months: number;
  frequency: PaymentFrequency;
  schedule: PaymentPlanEntry[];
};

const MONTHS_IN_PERIOD: Record<PaymentFrequency, number> = { monthly: 1, quarterly: 3 };

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function calculatePaymentPlan(input: PaymentPlanInput): PaymentPlanResult {
  const priceMinor = Math.max(0, Math.round(input.priceMinor));

  const downPaymentPercent = clamp(
    Math.round(input.downPaymentPercent),
    PAYMENT_PLAN_LIMITS.minDownPaymentPercent,
    PAYMENT_PLAN_LIMITS.maxDownPaymentPercent,
  );

  const months = clamp(
    Math.round(input.months),
    PAYMENT_PLAN_LIMITS.minMonths,
    PAYMENT_PLAN_LIMITS.maxMonths,
  );

  const frequency: PaymentFrequency = PAYMENT_FREQUENCIES.includes(input.frequency)
    ? input.frequency
    : 'monthly';

  const step = MONTHS_IN_PERIOD[frequency];
  const downPaymentMinor = Math.round((priceMinor * downPaymentPercent) / 100);
  const remainderMinor = priceMinor - downPaymentMinor;

  // Кількість платежів: неповний період теж оплачується
  const installmentsCount = Math.max(1, Math.ceil(months / step));

  // Регулярний платіж округлюємо вниз до гривні — так фінальний платіж
  // завжди трохи більший, а не менший за решту
  const rawInstallment = Math.floor(remainderMinor / installmentsCount / 100) * 100;
  const installmentMinor = Math.max(0, rawInstallment);
  const finalPaymentMinor = remainderMinor - installmentMinor * (installmentsCount - 1);

  const schedule: PaymentPlanEntry[] = [];
  let balance = remainderMinor;

  for (let index = 1; index <= installmentsCount; index += 1) {
    const isLast = index === installmentsCount;
    const amountMinor = isLast ? finalPaymentMinor : installmentMinor;
    balance -= amountMinor;

    schedule.push({
      index,
      monthOffset: index * step,
      amountMinor,
      balanceMinor: Math.max(0, balance),
    });
  }

  return {
    priceMinor,
    downPaymentMinor,
    downPaymentPercent,
    remainderMinor,
    installmentMinor,
    installmentsCount,
    finalPaymentMinor,
    months,
    frequency,
    schedule,
  };
}

export const FREQUENCY_LABEL: Record<PaymentFrequency, string> = {
  monthly: 'Щомісяця',
  quarterly: 'Щокварталу',
};
