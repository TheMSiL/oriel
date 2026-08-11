import { describe, expect, it } from 'vitest';

import { leadFormSchema, normalizePhone } from '@/server/validators/lead';

const valid = {
  name: 'Марія Левченко',
  phone: '+38 (067) 123-45-67',
  email: '',
  comment: '',
  consent: true,
  website: '',
};

describe('валідація заявки', () => {
  it('приймає коректну форму', () => {
    expect(leadFormSchema.safeParse(valid).success).toBe(true);
  });

  it('приймає телефон у різних записах', () => {
    for (const phone of ['+380671234567', '0671234567', '067 123 45 67', '+38 (067) 123-45-67']) {
      expect(leadFormSchema.safeParse({ ...valid, phone }).success, phone).toBe(true);
    }
  });

  it('відхиляє неповний і чужий номер', () => {
    for (const phone of ['123', '06712345', '+7 999 123 45 67', '']) {
      expect(leadFormSchema.safeParse({ ...valid, phone }).success, phone).toBe(false);
    }
  });

  it('вимагає імʼя з літер', () => {
    expect(leadFormSchema.safeParse({ ...valid, name: 'М' }).success).toBe(false);
    expect(leadFormSchema.safeParse({ ...valid, name: '12345' }).success).toBe(false);
    expect(leadFormSchema.safeParse({ ...valid, name: "Марія О'Ніл-Левченко" }).success).toBe(true);
  });

  it('без згоди заявку не приймає', () => {
    const result = leadFormSchema.safeParse({ ...valid, consent: false });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toContain('згода');
  });

  it('пошта не обовʼязкова, але має бути коректною', () => {
    expect(leadFormSchema.safeParse({ ...valid, email: '' }).success).toBe(true);
    expect(leadFormSchema.safeParse({ ...valid, email: 'client@example.com' }).success).toBe(true);
    expect(leadFormSchema.safeParse({ ...valid, email: 'не пошта' }).success).toBe(false);
  });

  it('обмежує довжину коментаря', () => {
    expect(leadFormSchema.safeParse({ ...valid, comment: 'а'.repeat(601) }).success).toBe(false);
  });

  it('honeypot має лишатися порожнім', () => {
    expect(leadFormSchema.safeParse({ ...valid, website: 'http://spam' }).success).toBe(false);
  });
});

describe('normalizePhone', () => {
  it('зводить будь-який запис до E.164', () => {
    for (const phone of ['+38 (067) 123-45-67', '0671234567', '+380671234567', '067 123 45 67']) {
      expect(normalizePhone(phone), phone).toBe('+380671234567');
    }
  });
});
