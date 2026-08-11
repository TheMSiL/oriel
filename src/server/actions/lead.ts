'use server';

import { headers } from 'next/headers';

import { checkRateLimit } from '@/lib/rate-limit';
import {
  leadSubmissionSchema,
  normalizePhone,
  type LeadSubmission,
} from '@/server/validators/lead';

/**
 * Приймання заявки.
 *
 * ⚠️ Демонстраційний режим: заявка **навмисно не зберігається** і нікуди не
 * надсилається. Усе інше працює по-справжньому — валідація, захист від ботів,
 * ліміт частоти, стани форми та номер звернення. Це дозволяє показати повний
 * UX без побічних ефектів.
 *
 * Щоб увімкнути реальне збереження, достатньо в цьому місці створити
 * `prisma.lead.create(...)` — модель `Lead` уже описана у схемі.
 */

export type LeadActionResult =
  | { ok: true; reference: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

/** Мінімальний час заповнення: миттєвий сабміт майже завжди означає бота. */
const MIN_FILL_MS = 1500;

function makeReference(): string {
  const now = new Date();
  const stamp = `${String(now.getDate()).padStart(2, '0')}${String(now.getMonth() + 1).padStart(2, '0')}`;
  const random = Math.floor(Math.random() * 9000) + 1000;
  return `ORL-${stamp}-${random}`;
}

export async function submitLead(input: LeadSubmission): Promise<LeadActionResult> {
  const requestHeaders = await headers();

  // Ліміт рахується по IP: 5 заявок за 10 хвилин з однієї адреси
  const limit = checkRateLimit(new Request('https://oriel.local', { headers: requestHeaders }), {
    key: 'lead',
    limit: 5,
    windowMs: 10 * 60_000,
  });

  if (!limit.allowed) {
    return {
      ok: false,
      error: 'Ви вже надіслали кілька заявок. Ми зв’яжемося найближчим часом.',
    };
  }

  const parsed = leadSubmissionSchema.safeParse(input);

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};

    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (typeof field === 'string' && !fieldErrors[field]) {
        fieldErrors[field] = issue.message;
      }
    }

    return { ok: false, error: 'Перевірте заповнені поля', fieldErrors };
  }

  const data = parsed.data;

  // Honeypot: приховане поле заповнене — мовчки вдаємо успіх, щоб бот не вчився
  if (data.website && data.website.length > 0) {
    return { ok: true, reference: makeReference() };
  }

  if (data.startedAt && Date.now() - data.startedAt < MIN_FILL_MS) {
    return { ok: false, error: 'Форма надіслана надто швидко. Спробуйте ще раз.' };
  }

  const payload = {
    name: data.name,
    phone: normalizePhone(data.phone),
    email: data.email || null,
    comment: data.comment || null,
    type: data.type,
    source: data.source,
    apartmentPublicId: data.apartmentPublicId || null,
    projectSlug: data.projectSlug || null,
    commercialPublicId: data.commercialPublicId || null,
    pageUrl: data.pageUrl || null,
    referrer: data.referrer || null,
    utm: {
      source: data.utmSource || null,
      medium: data.utmMedium || null,
      campaign: data.utmCampaign || null,
      content: data.utmContent || null,
      term: data.utmTerm || null,
    },
  };

  // Тут була б робота з БД і CRM. У демо лише лог у консоль сервера.
  if (process.env.NODE_ENV !== 'production') {
    console.info('[lead:demo] заявка прийнята, але не збережена', payload);
  }

  // Невелика затримка, щоб стани кнопки були помітні, як при реальній мережі
  await new Promise((resolve) => setTimeout(resolve, 550));

  return { ok: true, reference: makeReference() };
}
