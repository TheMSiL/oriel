# ORIEL Development

Корпоративний сайт вигаданого девелопера житла бізнес- та преміумкласу.
Не лендинг одного ЖК, а цифровий продукт: каталог квартир із серверною фільтрацією,
інтерактивний генплан, вибір квартири по фасаду й поверху, калькулятори,
хід будівництва, CRM-ready заявки, SEO.

> **Статус:** усі розділи сайту працюють. Актуальний прогрес — у [ROADMAP.md](ROADMAP.md).
> Закриті етапи 1–8; етап 9 (полірування) — частково.
>
> **Демонстраційний режим:** заявки з форм навмисно не зберігаються й нікуди не
> надсилаються — валідація, захист від ботів і стани форми при цьому справжні.
> CRM-інтеграція свідомо не робилась.

## Що працює

- Головна з інтерактивною картою, каталог із серверною фільтрацією (1188 квартир)
- Інтерактивний генплан і вибір квартири: будинок → секція → поверх → квартира
- Порівняння до 4 квартир, калькулятори розтермінування та іпотеки
- Хід будівництва, документи, новини, комерція, акції, про компанію, контакти
- SEO: `sitemap.xml` на 1256 URL, `robots.txt`, JSON-LD, canonical, OG
- 73 unit-тести, `lint` / `typecheck` / `build` — зелені

## Документація

| Файл                                           | Про що                                                     |
| ---------------------------------------------- | ---------------------------------------------------------- |
| [docs/brand.md](docs/brand.md)                 | бренд, логотип, слоган, позиціонування, 4 ЖК               |
| [docs/design-system.md](docs/design-system.md) | арт-дирекція, кольори, типографіка, рух, компоненти        |
| [docs/architecture.md](docs/architecture.md)   | sitemap, user flow, модель даних, пошук, генплан, CRM, SEO |
| [ROADMAP.md](ROADMAP.md)                       | етапи та статус виконання                                  |

## Стек

- **Next.js 16** (App Router, Server Components, Server Actions, Route Handlers)
- **React 19**, **TypeScript** (strict + `noUncheckedIndexedAccess`)
- **Tailwind CSS 4** з дизайн-токенами через CSS Variables
- **Motion** (Framer Motion) для сцен, **GSAP + ScrollTrigger** — лише для складних scroll-сцен
- **Prisma 7** + **PostgreSQL** (driver adapter `@prisma/adapter-pg`)
- **React Hook Form** + **Zod**
- **Zustand** — тільки для порівняння квартир і селектора
- **MapLibre GL**, **Embla Carousel**, **Lucide React**
- **Vitest**, **Playwright**, **ESLint**, **Prettier**

## Швидкий старт

```bash
# 1. Залежності
npm install

# 2. Змінні оточення
cp .env.example .env

# 3. PostgreSQL у Docker (порт 5432, база/користувач/пароль — oriel)
npm run db:up

# 4. Схема БД
npm run db:migrate

# 5. Тестові дані
npm run db:seed

# 6. Розробка
npm run dev
```

Сайт: http://localhost:3000

### Своя база замість Docker

Достатньо змінити `DATABASE_URL` у `.env` і запустити `npm run db:deploy`.
Docker-контейнер описаний у [docker-compose.yml](docker-compose.yml) і не є обов'язковим.

## Скрипти

| Команда                                         | Дія                                  |
| ----------------------------------------------- | ------------------------------------ |
| `npm run dev`                                   | dev-сервер                           |
| `npm run build`                                 | `prisma generate` + production build |
| `npm run start`                                 | production-сервер                    |
| `npm run lint` / `lint:fix`                     | ESLint                               |
| `npm run typecheck`                             | `tsc --noEmit`                       |
| `npm run format` / `format:check`               | Prettier                             |
| `npm run test` / `test:watch`                   | Vitest (unit)                        |
| `npm run test:e2e` / `test:e2e:ui`              | Playwright                           |
| `npm run db:up` / `db:down`                     | PostgreSQL у Docker                  |
| `npm run db:migrate` / `db:deploy` / `db:reset` | міграції Prisma                      |
| `npm run db:seed`                               | наповнення тестовими даними          |
| `npm run db:studio`                             | Prisma Studio                        |

## Змінні оточення

Повний перелік — у [.env.example](.env.example).

| Змінна                               | Призначення                                         |
| ------------------------------------ | --------------------------------------------------- |
| `DATABASE_URL`                       | рядок підключення до PostgreSQL                     |
| `NEXT_PUBLIC_APP_URL`                | базовий URL для `metadataBase`, sitemap, canonical  |
| `CRM_PROVIDER`                       | `mock` (dev) або `http` (prod)                      |
| `CRM_API_URL`, `CRM_API_KEY`         | реквізити CRM для `HttpCRMService`                  |
| `MAP_STYLE_URL`, `MAP_API_KEY`       | стиль MapLibre; порожнє значення → вбудований стиль |
| `STORAGE_PROVIDER`, `STORAGE_*`      | сховище документів: `local` або `s3`                |
| `ANALYTICS_PROVIDER`, `ANALYTICS_ID` | `none` / `console` / `ga4` / `plausible`            |

Секрети доступні лише серверним модулям. У браузер потрапляють виключно змінні з префіксом `NEXT_PUBLIC_`.

## Структура

```text
src/
  app/
    (marketing)/        публічні сторінки з Header/Footer
    api/                Route Handlers
  components/
    ui/ layout/ forms/ gallery/ maps/ motion/ analytics/
  features/             apartment-search, apartment-selector, masterplan, ...
  server/               actions/ queries/ services/ repositories/ validators/
  lib/                  db/ crm/ analytics/ seo/ storage/ rate-limit/ utils/ hooks/
  data/                 статичний контент і геометрія планувань
  types/                DTO для межі сервер → клієнт
  styles/               дизайн-токени
prisma/
  schema.prisma  seed.ts  migrations/
tests/
  unit/  e2e/
```

Правило Server/Client: усе — Server Component за замовчуванням. `'use client'` лише там,
де потрібна інтерактивність. Жоден модуль із `src/server/` не імпортується в клієнтський код.

## Дані та гроші

- Ціни зберігаються **в копійках** типом `BigInt` (`priceMinor`), форматуються лише на рівні представлення.
- Площі — `Decimal(6,2)`. Float для грошей і площ не використовується.
- Ієрархія: `Project → Building → Section → Floor → Apartment` через реальні relations,
  з індексами під усі поля фільтрації.
- Продані квартири не видаляються: URL лишається живим зі статусом «Продано».

## Ліцензія на контент

Бренд ORIEL, назви комплексів, тексти, документи та зображення — вигадані та створені
для цього проєкту. Жодні матеріали реальних забудовників не використовуються.
