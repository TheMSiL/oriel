/** Статичні константи бренду та навігації. Динаміка (ЖК) приходить з БД. */

export const SITE = {
  name: 'ORIEL',
  nameFull: 'ORIEL Development',
  legalName: 'ТОВ «ОРІЕЛ ДЕВЕЛОПМЕНТ»',
  tagline: 'Простір, у якому залишаються',
  description:
    'ORIEL — девелопер житлових комплексів бізнес- та преміумкласу. Ми створюємо не квадратні метри, а середовище для життя.',
  locale: 'uk_UA',
  lang: 'uk',
  url: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
  phone: '+380671234567',
  phoneAlt: '+380442280190',
  email: 'sales@oriel.dev',
  pressEmail: 'press@oriel.dev',
  address: 'вул. Липова Алея, 14, офіс продажу ORIEL',
  workingHours: 'Щодня 9:00 — 20:00',
  coordinates: { lat: 50.4212, lng: 30.5222 },
} as const;

export type NavItem = {
  label: string;
  href: string;
  /** Позначає пункт, який розгортається списком ЖК */
  hasProjectsDropdown?: boolean;
};

export const PRIMARY_NAV: readonly NavItem[] = [
  { label: 'Проєкти', href: '/projects', hasProjectsDropdown: true },
  { label: 'Квартири', href: '/apartments' },
  { label: 'Комерційна нерухомість', href: '/commercial' },
  { label: 'Про компанію', href: '/about' },
  { label: 'Новини', href: '/news' },
  { label: 'Контакти', href: '/contacts' },
] as const;

export const FOOTER_NAV: readonly { title: string; items: readonly NavItem[] }[] = [
  {
    title: 'Нерухомість',
    items: [
      { label: 'Житлові комплекси', href: '/projects' },
      { label: 'Каталог квартир', href: '/apartments' },
      { label: 'Комерційні приміщення', href: '/commercial' },
      { label: 'Спеціальні умови', href: '/offers' },
    ],
  },
  {
    title: 'Компанія',
    items: [
      { label: 'Про ORIEL', href: '/about' },
      { label: 'Новини', href: '/news' },
      { label: 'Контакти', href: '/contacts' },
    ],
  },
  {
    title: 'Документи',
    items: [
      { label: 'Політика конфіденційності', href: '/privacy' },
      { label: 'Умови використання', href: '/terms' },
    ],
  },
] as const;

export const SOCIAL_LINKS: readonly { label: string; href: string }[] = [
  { label: 'Instagram', href: 'https://instagram.com/oriel.development' },
  { label: 'Facebook', href: 'https://facebook.com/oriel.development' },
  { label: 'YouTube', href: 'https://youtube.com/@oriel.development' },
  { label: 'LinkedIn', href: 'https://linkedin.com/company/oriel-development' },
] as const;
