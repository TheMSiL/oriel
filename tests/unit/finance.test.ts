import { describe, expect, it } from 'vitest';

import { calculateMortgage, MORTGAGE_LIMITS } from '@/lib/finance/mortgage';
import { calculatePaymentPlan, PAYMENT_PLAN_LIMITS } from '@/lib/finance/payment-plan';

const PRICE = 4_850_000_00; // 4 850 000 ₴ у копійках

describe('розтермінування', () => {
  it('сума графіка точно дорівнює залишку — копійки не губляться', () => {
    for (const months of [6, 12, 18, 25, 30]) {
      for (const frequency of ['monthly', 'quarterly'] as const) {
        const plan = calculatePaymentPlan({
          priceMinor: PRICE,
          downPaymentPercent: 35,
          months,
          frequency,
        });

        const total = plan.schedule.reduce((sum, entry) => sum + entry.amountMinor, 0);

        expect(total).toBe(plan.remainderMinor);
        expect(plan.downPaymentMinor + total).toBe(plan.priceMinor);
      }
    }
  });

  it('перший внесок рахується від вартості', () => {
    const plan = calculatePaymentPlan({
      priceMinor: PRICE,
      downPaymentPercent: 30,
      months: 12,
      frequency: 'monthly',
    });

    expect(plan.downPaymentMinor).toBe(Math.round(PRICE * 0.3));
    expect(plan.remainderMinor).toBe(PRICE - plan.downPaymentMinor);
  });

  it('залишок від округлення потрапляє у фінальний платіж, а не губиться', () => {
    const plan = calculatePaymentPlan({
      priceMinor: 3_333_333_33,
      downPaymentPercent: 20,
      months: 7,
      frequency: 'monthly',
    });

    expect(plan.finalPaymentMinor).toBeGreaterThanOrEqual(plan.installmentMinor);
    expect(plan.installmentMinor * (plan.installmentsCount - 1) + plan.finalPaymentMinor).toBe(
      plan.remainderMinor,
    );
  });

  it('квартальна частота дає втричі менше платежів', () => {
    const monthly = calculatePaymentPlan({
      priceMinor: PRICE,
      downPaymentPercent: 30,
      months: 18,
      frequency: 'monthly',
    });
    const quarterly = calculatePaymentPlan({
      priceMinor: PRICE,
      downPaymentPercent: 30,
      months: 18,
      frequency: 'quarterly',
    });

    expect(monthly.installmentsCount).toBe(18);
    expect(quarterly.installmentsCount).toBe(6);
    expect(quarterly.installmentMinor).toBeGreaterThan(monthly.installmentMinor);
  });

  it('залишок спадає до нуля', () => {
    const plan = calculatePaymentPlan({
      priceMinor: PRICE,
      downPaymentPercent: 40,
      months: 12,
      frequency: 'monthly',
    });

    expect(plan.schedule.at(-1)?.balanceMinor).toBe(0);

    for (let index = 1; index < plan.schedule.length; index += 1) {
      expect(plan.schedule[index]!.balanceMinor).toBeLessThan(
        plan.schedule[index - 1]!.balanceMinor,
      );
    }
  });

  it('обрізає параметри до допустимих меж', () => {
    const plan = calculatePaymentPlan({
      priceMinor: PRICE,
      downPaymentPercent: 5,
      months: 999,
      frequency: 'monthly',
    });

    expect(plan.downPaymentPercent).toBe(PAYMENT_PLAN_LIMITS.minDownPaymentPercent);
    expect(plan.months).toBe(PAYMENT_PLAN_LIMITS.maxMonths);
  });
});

describe('іпотека', () => {
  it('ануїтет: платіж більший за просте ділення на строк', () => {
    const result = calculateMortgage({
      priceMinor: PRICE,
      downPaymentPercent: 30,
      annualRatePercent: 16.9,
      years: 10,
    });

    expect(result.monthlyPaymentMinor).toBeGreaterThan(result.loanMinor / result.months);
    expect(result.overpaymentMinor).toBeGreaterThan(0);
  });

  it('нижча ставка означає меншу переплату', () => {
    const base = { priceMinor: PRICE, downPaymentPercent: 30, years: 10 };

    const expensive = calculateMortgage({ ...base, annualRatePercent: 16.9 });
    const cheap = calculateMortgage({ ...base, annualRatePercent: 7 });

    expect(cheap.monthlyPaymentMinor).toBeLessThan(expensive.monthlyPaymentMinor);
    expect(cheap.overpaymentMinor).toBeLessThan(expensive.overpaymentMinor);
  });

  it('довший строк зменшує платіж, але збільшує переплату', () => {
    const base = { priceMinor: PRICE, downPaymentPercent: 30, annualRatePercent: 12.5 };

    const short = calculateMortgage({ ...base, years: 5 });
    const long = calculateMortgage({ ...base, years: 20 });

    expect(long.monthlyPaymentMinor).toBeLessThan(short.monthlyPaymentMinor);
    expect(long.overpaymentMinor).toBeGreaterThan(short.overpaymentMinor);
  });

  it('сума кредиту дорівнює вартості мінус внесок', () => {
    const result = calculateMortgage({
      priceMinor: PRICE,
      downPaymentPercent: 40,
      annualRatePercent: 12,
      years: 10,
    });

    expect(result.downPaymentMinor + result.loanMinor).toBe(PRICE);
  });

  it('обрізає ставку та строк до допустимих меж', () => {
    const result = calculateMortgage({
      priceMinor: PRICE,
      downPaymentPercent: 99,
      annualRatePercent: 250,
      years: 99,
    });

    expect(result.downPaymentPercent).toBe(MORTGAGE_LIMITS.maxDownPaymentPercent);
    expect(result.annualRatePercent).toBe(MORTGAGE_LIMITS.maxRatePercent);
    expect(result.years).toBe(MORTGAGE_LIMITS.maxYears);
  });
});
