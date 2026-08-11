# ORIEL — Архітектура продукту

## 1. Sitemap

### Публічні маршрути

```text
/                                        головна
/projects                                каталог житлових комплексів
/projects/[slug]                         сторінка ЖК
/projects/[slug]/apartments              вибір квартири в межах ЖК (візуальний селектор)
/projects/[slug]/apartments/[id]         квартира в контексті ЖК (canonical → /apartments/[id])
/projects/[slug]/construction            хід будівництва
/projects/[slug]/gallery                 галерея
/projects/[slug]/documents               документи
/apartments                              каталог квартир (глобальні фільтри)
/apartments/[id]                         сторінка квартири (canonical)
/apartments/compare                      порівняння (noindex)
/commercial                              комерційна нерухомість
/commercial/[id]                         приміщення
/about                                   про компанію
/news                                    новини
/news/[slug]                             стаття
/offers                                  акції та пропозиції
/offers/[slug]                           акція
/contacts                                контакти
/privacy                                 політика конфіденційності
/terms                                   умови використання
/not-found                               404
```

### API (Route Handlers)

```text
POST   /api/leads              створення заявки (дублює Server Action для зовнішніх інтеграцій)
GET    /api/apartments         пошук квартир (JSON, для infinite loading та мобільного пікера)
POST   /api/comparison         валідація/резолв списку id порівняння
POST   /api/mortgage           іпотечний розрахунок
POST   /api/payment-plan       розрахунок розтермінування
GET    /api/files/[id]         віддача документа/PDF з перевіркою прав і MIME
```

Правило: усі форми йдуть через **Server Actions**. `/api/leads` існує окремо як публічний ендпоінт для лендінгів/зовнішніх форм і використовує той самий сервісний шар.

## 2. User flows

### 2.1 Основний: пошук квартири через каталог

```text
Головна → «Обрати квартиру» → /apartments
  → фільтри (кімнати, ціна, ЖК, площа)   [стан у URL]
  → сортування / grid|list
  → картка квартири → /apartments/[id]
  → [Додати до порівняння] або [Записатись на перегляд]
  → форма (Server Action) → Lead → CRM
```

### 2.2 Візуальний: від генплану до квартири

```text
/projects/verde
  → Генплан (SVG overlay поверх рендера)
  → hover/tap на будинок → картка (статус, поверховість, вільні квартири)
  → «Обрати квартиру» → /projects/verde/apartments?building=B1
  → Секція (перемикач)
  → Фасад секції: підсвітка поверхів за наявністю
  → Поверх → план поверху
  → hover на квартиру → міні-картка → клік → /apartments/[id]
```

Mobile: замість фасаду — послідовний picker `Будинок → Секція → Поверх → Квартира` зі списками й bottom sheet, план поверху вантажиться окремо з pinch-zoom.

### 2.3 Фінансовий

```text
/apartments/[id] → «Розрахувати розтермінування»
  → перший внесок / термін / частота платежів
  → POST /api/payment-plan (розрахунок на сервері)
  → графік платежів → «Отримати умови» → Lead
```

## 3. Модель даних

### 3.1 Ієрархія

```text
Developer
  └── Project (ЖК)
        ├── Building (будинок / корпус)
        │     └── Section (секція)
        │           └── Floor (поверх)
        │                 └── Apartment
        │                       ├── ApartmentFeature
        │                       ├── ApartmentImage
        │                       └── ApartmentPlan
        ├── CommercialUnit
        ├── InfrastructurePoint
        ├── ConstructionUpdate → ConstructionImage
        ├── Document
        └── Offer (M:N з Apartment)
```

`Apartment` зберігає денормалізовані `projectId`, `buildingId`, `sectionId`, `floorId` **як реальні foreign keys** — це дає пласку фільтрацію без join-ів по всьому ланцюжку, зберігаючи цілісність.

### 3.2 Ключові рішення

| Рішення                                                | Обґрунтування                                                  |
| ------------------------------------------------------ | -------------------------------------------------------------- |
| Гроші — `Int` у копійках (`priceMinor`)                | жодних float-похибок; форматування лише на рівні представлення |
| Площі — `Decimal(6,2)`                                 | 68.40 м² зберігається точно                                    |
| `ApartmentStatus` enum: `AVAILABLE / RESERVED / SOLD`  | точно за ТЗ                                                    |
| `slug` унікальний на `Project`, `NewsArticle`, `Offer` | людські URL                                                    |
| `Apartment.publicId` (напр. `verde-b1-s2-f9-04`)       | стабільний URL, не залежить від cuid                           |
| `sortOrder` на будинках/секціях/поверхах               | керований порядок у селекторі                                  |
| `deletedAt` замість фізичного видалення                | не ламаємо SEO-URL                                             |

### 3.3 Індекси

`Apartment`: `projectId`, `buildingId`, `sectionId`, `floorId`, `rooms`, `priceMinor`, `area`, `status`, `floorNumber`, складені `(projectId, status)`, `(status, rooms, priceMinor)`.
`CommercialUnit`: `projectId`, `purpose`, `status`, `priceMinor`.
`Lead`: `status`, `createdAt`, `projectId`.
`ConstructionUpdate`: `(projectId, year, month)`.

## 4. Архітектура пошуку та фільтрації

### 4.1 Контракт

```ts
interface ApartmentSearchParams {
  project?: string[]; // slug ЖК
  building?: string[];
  section?: string[];
  rooms?: number[]; // 0 = студія
  priceFrom?: number; // грн (мінорні одиниці всередині)
  priceTo?: number;
  areaFrom?: number;
  areaTo?: number;
  floorFrom?: number;
  floorTo?: number;
  status?: ApartmentStatus[];
  balcony?: boolean;
  terrace?: boolean;
  duplex?: boolean;
  view?: string[];
  readiness?: string[]; // квартал введення
  sort?: 'price-asc' | 'price-desc' | 'area-asc' | 'area-desc' | 'floor-asc' | 'floor-desc';
  page?: number;
  perPage?: number;
}
```

### 4.2 Потік

```text
URL searchParams
  → parseApartmentSearchParams()   (Zod, коерція, кліпінг діапазонів)
  → buildApartmentWhere()          (Prisma.ApartmentWhereInput)
  → apartmentRepository.search()   (findMany + count у одній транзакції)
  → Server Component рендерить результати
```

**Фільтрація завжди на сервері.** Клієнт ніколи не отримує повний список квартир. Компонент фільтрів — Client Component, який лише пише в URL через `router.replace(..., { scroll: false })` з debounce 300 мс; дані перезапитує Next через RSC-навігацію.

Фасети (кількість квартир на кожне значення фільтра) рахуються окремим `groupBy`-запитом і кешуються на 60 с.

### 4.3 Кешування

- Списки/фасети: `unstable_cache` з тегами `apartments`, `apartments:{projectSlug}`.
- Сторінки ЖК, новин, акцій: статична генерація + `revalidate: 3600`.
- Сторінка квартири: `revalidate: 300` (ціна/статус змінюються).
- Інвалідація: `revalidateTag` після оновлення даних (готово під CMS/CRM webhook).

## 5. Архітектура генплану (Masterplan)

```text
<Masterplan>
  ├── <Image>                       рендер території (AVIF, priority=false)
  ├── <svg viewBox="0 0 1600 1000"> координати з БД, не з коду
  │     ├── <polygon data-building>  контури будинків
  │     ├── <g data-poi>             майданчики, паркінг, комерція, вхідні групи
  │     └── <path data-route>        пішохідні маршрути
  ├── <MasterplanTooltip>            glass-картка: номер, статус, поверхи, здача, вільні
  └── <MasterplanLegend>
```

- Геометрія (`points`, `centroid`) зберігається у `Building.shapePoints` / `InfrastructurePoint.coords` — **не хардкодиться в компонентах**.
- Взаємодія: `mouseenter` / `focus` / `tap`. Кожен полігон — `<a>` або `<button>` із `aria-label`, тож доступний із клавіатури без hover.
- Mobile: `MasterplanMobile` — той самий SVG у контейнері з pinch-zoom/pan (`pointer events`, без сторонніх бібліотек) + список будинків + `BottomSheet` з деталями.
- Продуктивність: SVG інлайниться (без окремого запиту), зображення — `sizes` під контейнер, підсвітка через CSS `fill-opacity`/`transform` (GPU), без re-render React на hover (стан у `data-`атрибуті + CSS, React-стан лише для тултипа).

## 6. Архітектура вибору квартири

Три рівні, кожен — окремий feature-модуль:

```text
features/apartment-selector/
  ├── selector-context.tsx        Zustand store: {buildingId, sectionId, floorId}
  ├── building-selector.tsx       перемикач корпусів + фасад
  ├── section-facade.tsx          SVG фасад секції: смуги поверхів
  ├── floor-plan.tsx              SVG план поверху: полігони квартир
  ├── apartment-hover-card.tsx    міні-картка
  └── mobile-picker.tsx           послідовний picker для < lg
```

Дані підвантажуються порівнево через RSC (`/projects/[slug]/apartments?building=&section=&floor=`) — стан живе в URL, тому екран шариться посиланням і працює з кнопкою «назад».

Підсвітка поверху: `available > 0` → акцент, `RESERVED` тільки → бурштиновий, все `SOLD` → сірий + діагональне штрихування (patterns у `<defs>`).

## 7. Порівняння

- Сховище: `localStorage` ключ `oriel:compare` — масив `publicId`, максимум 4.
- Zustand store з `persist` + `onRehydrateStorage` для синхронізації після перезавантаження.
- Валідація на сервері: `POST /api/comparison` приймає id-шники, повертає лише існуючі квартири (браузеру не довіряємо).
- Сторінка `/apartments/compare` — `noindex`, дані рендеряться після резолву на сервері.

## 8. CRM

```ts
interface CRMService {
  createLead(input: CRMLeadInput): Promise<CRMLeadResult>;
}
```

Реалізації: `MockCRMService` (dev, лог + затримка), `HttpCRMService` (prod, `CRM_API_URL` + `CRM_API_KEY`). Вибір — через `CRM_PROVIDER` у фабриці `lib/crm/index.ts`.

Потік створення заявки (fail-safe):

```text
1. Zod-валідація (сервер)
2. rate-limit по IP + honeypot
3. перевірка існування apartmentId/projectId у БД
4. prisma.lead.create()               ← lead ніколи не втрачається
5. try { crm.createLead() }
6. lead.update({ crmStatus, crmId, crmError })   ← результат фіксується
7. повернення успіху користувачу незалежно від кроку 5
```

Помилка CRM ніколи не показується користувачу і не блокує успішний стан форми.

## 9. Аналітика

```ts
interface AnalyticsService {
  track(event: AnalyticsEvent, payload?: Record<string, string | number | boolean>): void;
}
```

UI викликає лише `analytics.track('apartment_view', {...})`. Провайдер (GA4/Plausible/консоль) підмінюється у `lib/analytics/index.ts` за `ANALYTICS_PROVIDER`. Перелік подій — типізований union, довільні рядки заборонені.

## 10. SEO-стратегія

| Тип сторінки                  | Індексація      | Особливості                                                               |
| ----------------------------- | --------------- | ------------------------------------------------------------------------- |
| Головна, /about, /contacts    | index           | Organization + WebSite JSON-LD                                            |
| /projects, /projects/[slug]   | index           | ApartmentComplex + Residence, унікальні metadata, FAQPage                 |
| /apartments (без фільтрів)    | index           | canonical без query                                                       |
| /apartments?... (з фільтрами) | noindex, follow | canonical → `/apartments`                                                 |
| /apartments/[id]              | index           | Offer + Residence + BreadcrumbList                                        |
| /apartments/[id] статус SOLD  | index           | `availability: SoldOut`, банер «Продано» + блок схожих квартир, URL живий |
| /apartments/compare           | noindex         | —                                                                         |
| /news/[slug], /offers/[slug]  | index           | Article / Offer                                                           |
| /commercial/[id]              | index           | Offer                                                                     |

- `metadataBase` з `NEXT_PUBLIC_APP_URL`, шаблон `%s | ORIEL`.
- `sitemap.ts` збирає проєкти, доступні та заброньовані квартири, новини, акції, комерцію; виключає compare, query-URL, API.
- `hreflang` готується у `lib/seo/alternates.ts` (`uk` активна, `en` — заготовка).

## 11. Структура проєкту

```text
src/
  app/
    (marketing)/          усі публічні сторінки з Header/Footer
    api/
    sitemap.ts robots.ts not-found.tsx
  components/
    ui/ layout/ forms/ gallery/ maps/ motion/
  features/
    apartment-search/ apartment-selector/ apartment-comparison/
    masterplan/ floor-plan/ payment-plan/ mortgage/
    infrastructure-map/ construction/ lead-form/
  server/
    actions/ queries/ services/ repositories/ validators/
  lib/
    db/ crm/ analytics/ seo/ storage/ rate-limit/ utils/
  data/ types/ styles/ i18n/
prisma/
  schema.prisma seed.ts
```

Правило Server/Client: усе — Server Component за замовчуванням. `'use client'` дозволений лише у `components/ui` (інтерактивні примітиви), `components/forms`, `components/maps`, `components/motion`, `features/*/[client-компоненти]`. Жоден файл із `server/` не імпортується в клієнтський модуль.

## 12. Mobile UX

| Екран          | Desktop                          | Mobile                                                  |
| -------------- | -------------------------------- | ------------------------------------------------------- |
| Header         | горизонтальне меню + dropdown ЖК | лого, телефон, бургер → fullscreen                      |
| Генплан        | SVG overlay + hover              | zoom/pan + список + bottom sheet                        |
| Вибір квартири | фасад секції з підсвіткою        | послідовний picker                                      |
| Каталог        | сайдбар фільтрів                 | кнопка «Фільтри» → повноекранний drawer + лічильник     |
| План квартири  | великий SVG/зображення           | pinch-zoom, повноекранний перегляд                      |
| Порівняння     | таблиця                          | горизонтальний скрол із закріпленою колонкою параметрів |
| Форми          | 2 колонки                        | 1 колонка, `inputmode`, великі поля 52px                |

Sticky bottom bar на сторінці квартири (ціна + «Записатись на перегляд») — тільки mobile.

## 13. Performance plan

- Бюджет JS на маршрут: ≤ 120 kB gzip (крім `/apartments` та сторінки ЖК — ≤ 170 kB).
- `dynamic(() => import(...), { ssr: false })` для: карти, лайтбокса, калькуляторів, GSAP-сцен.
- GSAP підключається лише на сторінках зі складними scroll-сценами (головна, ЖК, about).
- Зображення: AVIF/WebP, `sizes` під реальний контейнер, `priority` тільки для Hero.
- План поверху та фасад — SVG (векторні, кешуються, масштабуються без втрат).
- Шрифти: `next/font` self-hosted, `display: swap`, підмножина `cyrillic latin`.
- CLS: усі медіа мають зарезервоване `aspect-ratio`; skeleton точно повторює геометрію контенту.
- Re-render: фільтри дебаунсяться, hover-стани — на CSS, списки мемоізовані по `publicId`.

## 14. Безпека

- Валідація Zod на межі кожного Server Action / Route Handler.
- Rate limit: in-memory sliding window (`lib/rate-limit`), інтерфейс готовий під Redis.
- Honeypot-поле + мінімальний час заповнення форми.
- Перевірка існування `apartmentId` / `projectId` у БД перед створенням Lead.
- `/api/files/[id]` — whitelist MIME, ліміт розміру, віддача лише опублікованих документів.
- Secure headers + CSP у `next.config.ts`.
- Секрети — тільки `server-only` модулі; жоден ключ не потрапляє в `NEXT_PUBLIC_`.
- Audit log заявок: `LeadAuditEntry` (IP-хеш, user agent, дія, час).
