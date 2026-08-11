# Деплой

Репозиторій: <https://github.com/TheMSiL/oriel.git> (гілка `main`)
Проєкт Vercel: `themsils-projects/oriel` (уже створений і привʼязаний, `.vercel/` локально)

## Головне обмеження: збірка ходить у базу

Це не сайт на статичних JSON — увесь контент лежить у PostgreSQL, і **`next build`
виконує запити до бази**:

- `generateStaticParams` у девʼяти маршрутах: [projects/[slug]](../src/app/(marketing)/projects/[slug]/page.tsx),
  його вкладені `gallery` / `documents` / `construction` / `apartments`,
  [apartments/[id]](<../src/app/(marketing)/apartments/[id]/page.tsx>),
  [commercial/[id]](<../src/app/(marketing)/commercial/[id]/page.tsx>),
  [news/[slug]](<../src/app/(marketing)/news/[slug]/page.tsx>),
  [offers/[slug]](<../src/app/(marketing)/offers/[slug]/page.tsx>)
- [sitemap.ts](../src/app/sitemap.ts) — будує 1256 URL із бази

Локальний `DATABASE_URL` вказує на `localhost:5432` (Docker). Vercel до нього не
достукається, тож **без зовнішньої бази збірка на Vercel впаде**. Потрібен
хостинговий Postgres із публічним доступом.

## Порядок дій

### 1. Створити базу

Через маркетплейс Vercel (Neon має безкоштовний тариф):

```bash
vercel integration add neon
```

Команда зупиниться на `integration_terms_acceptance_required` — умови Neon треба
прийняти в браузері вручну, за посиланням, яке вона друкує. Це юридична згода,
її не можна автоматизувати. Після прийняття команду повторити.

Підійде і будь-який інший Postgres (Supabase, Railway, власний сервер) — тоді
рядок підключення додається вручну:

```bash
vercel env add DATABASE_URL production
```

### 2. Накотити схему й наповнити даними

Локально, вказавши на хмарну базу:

```bash
vercel env pull .env.production.local
DATABASE_URL="<рядок підключення>" npx prisma migrate deploy
DATABASE_URL="<рядок підключення>" npx prisma db seed
```

Сід детермінований: 1 забудовник, 4 ЖК, 1188 квартир, комерція, новини, акції,
документи, хід будівництва. Повторний запуск дає той самий результат.

### 3. Задати публічну адресу

`NEXT_PUBLIC_SITE_URL` використовується в canonical, OG і sitemap:

```bash
vercel env add NEXT_PUBLIC_SITE_URL production   # https://<домен>
```

### 4. Деплой

```bash
vercel deploy --prod
```

`postinstall` у [package.json](../package.json) робить `prisma generate`, тож
`src/generated` у репозиторії не потрібен.

## Що перевірити після деплою

- `/` — герой, секції зʼявляються при скролі
- `/apartments` — фільтри змінюють URL і результати
- `/sitemap.xml` — 1256 URL
- `/projects/riva` — генплан клікабельний, вибір квартири працює
- Форма заявки — повертає номер звернення (у базу навмисно нічого не пишеться)
