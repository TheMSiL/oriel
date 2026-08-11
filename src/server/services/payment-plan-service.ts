import 'server-only';

import { prisma } from '@/lib/db';
import {
  calculatePaymentPlan,
  type PaymentPlanInput,
  type PaymentPlanResult,
} from '@/lib/finance/payment-plan';
import { calculateMortgage, type MortgageInput, type MortgageResult } from '@/lib/finance/mortgage';

export interface PaymentPlanService {
  calculate(input: PaymentPlanInput): Promise<PaymentPlanResult>;
  /** Розрахунок за ідентифікатором квартири: ціна береться з БД, а не з браузера */
  calculateForApartment(
    publicId: string,
    input: Omit<PaymentPlanInput, 'priceMinor'>,
  ): Promise<PaymentPlanResult | null>;
}

export interface MortgageService {
  calculate(input: MortgageInput): Promise<MortgageResult>;
  calculateForApartment(
    publicId: string,
    input: Omit<MortgageInput, 'priceMinor'>,
  ): Promise<MortgageResult | null>;
}

/**
 * Ціна ніколи не приймається з клієнта: інакше калькулятор можна було б
 * «умовити» показати будь-яку суму й зробити скріншот.
 */
async function loadPriceMinor(publicId: string): Promise<number | null> {
  const apartment = await prisma.apartment.findUnique({
    where: { publicId },
    select: { priceMinor: true },
  });

  return apartment ? Number(apartment.priceMinor) : null;
}

export const paymentPlanService: PaymentPlanService = {
  async calculate(input) {
    return calculatePaymentPlan(input);
  },

  async calculateForApartment(publicId, input) {
    const priceMinor = await loadPriceMinor(publicId);
    if (priceMinor === null) return null;

    return calculatePaymentPlan({ ...input, priceMinor });
  },
};

export const mortgageService: MortgageService = {
  async calculate(input) {
    return calculateMortgage(input);
  },

  async calculateForApartment(publicId, input) {
    const priceMinor = await loadPriceMinor(publicId);
    if (priceMinor === null) return null;

    return calculateMortgage({ ...input, priceMinor });
  },
};
