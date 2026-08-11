import { z } from 'zod';

/**
 * Валідація заявки. Та сама схема працює і на клієнті (React Hook Form),
 * і на сервері — розходження між ними неможливе за побудовою.
 */

export const LEAD_TYPES = [
  'CONSULTATION',
  'VIEWING',
  'BOOKING',
  'CALLBACK',
  'COMMERCIAL',
  'PRESENTATION',
  'PAYMENT_PLAN',
] as const;

export type LeadTypeValue = (typeof LEAD_TYPES)[number];

/** Український номер у будь-якому вигляді, який дає 10 цифр національного формату. */
const phoneSchema = z
  .string()
  .trim()
  .min(1, 'Вкажіть номер телефону')
  .refine((value) => {
    const digits = value.replace(/\D/g, '');
    const national = digits.startsWith('380') ? `0${digits.slice(3)}` : digits;
    return national.length === 10 && national.startsWith('0');
  }, 'Схоже, у номері помилка. Формат: +38 (0XX) XXX-XX-XX');

export const leadFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Вкажіть імʼя')
    .max(80, 'Забагато символів')
    .regex(/^[\p{L}\s'’-]+$/u, 'Імʼя може містити лише літери'),

  phone: phoneSchema,

  email: z.string().trim().max(120).email('Перевірте адресу пошти').optional().or(z.literal('')),

  comment: z.string().trim().max(600, 'Максимум 600 символів').optional().or(z.literal('')),

  // Саме `boolean` із перевіркою, а не `literal(true)`: інакше тип поля
  // звузився б до `true` і форму неможливо було б ініціалізувати незнятою
  consent: z.boolean().refine((value) => value === true, 'Потрібна згода на обробку даних'),

  /** Пастка для ботів: люди це поле не бачать і не заповнюють */
  website: z.string().max(0, 'Помилка перевірки').optional().or(z.literal('')),

  /** Мітка часу відкриття форми — миттєве надсилання видає бота */
  startedAt: z.number().int().nonnegative().optional(),
});

export type LeadFormValues = z.infer<typeof leadFormSchema>;

/** Повний payload, який отримує Server Action. */
export const leadSubmissionSchema = leadFormSchema.extend({
  type: z.enum(LEAD_TYPES),
  source: z.string().trim().min(1).max(60),
  apartmentPublicId: z.string().trim().max(80).optional().or(z.literal('')),
  projectSlug: z.string().trim().max(80).optional().or(z.literal('')),
  commercialPublicId: z.string().trim().max(80).optional().or(z.literal('')),
  pageUrl: z.string().trim().max(500).optional().or(z.literal('')),
  referrer: z.string().trim().max(500).optional().or(z.literal('')),
  utmSource: z.string().trim().max(120).optional().or(z.literal('')),
  utmMedium: z.string().trim().max(120).optional().or(z.literal('')),
  utmCampaign: z.string().trim().max(120).optional().or(z.literal('')),
  utmContent: z.string().trim().max(120).optional().or(z.literal('')),
  utmTerm: z.string().trim().max(120).optional().or(z.literal('')),
});

export type LeadSubmission = z.infer<typeof leadSubmissionSchema>;

export const LEAD_TYPE_LABEL: Record<LeadTypeValue, string> = {
  CONSULTATION: 'Консультація',
  VIEWING: 'Запис на перегляд',
  BOOKING: 'Бронювання',
  CALLBACK: 'Зворотний дзвінок',
  COMMERCIAL: 'Комерційна нерухомість',
  PRESENTATION: 'Презентація',
  PAYMENT_PLAN: 'Умови розтермінування',
};

/** Нормалізує телефон до E.164 для зберігання. */
export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  const national = digits.startsWith('380') ? digits.slice(3) : digits.replace(/^0/, '');
  return `+380${national.slice(0, 9)}`;
}
