# Деплой

| | |
|---|---|
| Продакшн | <https://oriel-peach.vercel.app> |
| Репозиторій | <https://github.com/TheMSiL/oriel> (гілка `main`) |
| Проєкт Vercel | `themsils-projects/oriel` |
| База | Neon Postgres (маркетплейс Vercel), регіон `us-east-1` |

Командний домен `oriel-themsils-projects.vercel.app` закритий SSO і редіректить на
логін Vercel — публічне посилання лише `oriel-peach.vercel.app`.

## Чому збірці потрібна база

Це не сайт на статичних JSON — увесь контент лежить у PostgreSQL, і **`next build`
виконує запити до бази**:

- `generateStaticParams` у девʼяти маршрутах: [projects/[slug]](../src/app/(marketing)/projects/[slug]/page.tsx),
  його вкладені `gallery` / `documents` / `construction` / `apartments`,
  [apartments/[id]](<../src/app/(marketing)/apartments/[id]/page.tsx>) (перші 24 квартири),
  [commercial/[id]](<../src/app/(marketing)/commercial/[id]/page.tsx>),
  [news/[slug]](<../src/app/(marketing)/news/[slug]/page.tsx>),
  [offers/[slug]](<../src/app/(marketing)/offers/[slug]/page.tsx>)
- [sitemap.ts](../src/app/sitemap.ts) — будує 1256 URL із бази

Тому без доступного `DATABASE_URL` збірка на Vercel падає. Локальний Docker
(`localhost:5432`) з хмари недосяжний.

## Змінні оточення

Neon через `vercel integration add neon` сам додав `DATABASE_URL`,
`DATABASE_URL_UNPOOLED` і супутні `PG*`/`POSTGRES_*` у Production, Preview і
Development. Руками додано лише:

| Змінна | Оточення | Значення |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | Production | `https://oriel-peach.vercel.app` |
| `NEXT_PUBLIC_APP_URL` | Preview | `https://oriel-git-main-themsils-projects.vercel.app` |

`NEXT_PUBLIC_APP_URL` читає [src/data/site.ts](../src/data/site.ts) — від нього
залежать `metadataBase`, canonical, OG і sitemap. Без нього все посилалося б на
`http://localhost:3000`.

## Схема й дані

`prisma.config.ts` робить `import 'dotenv/config'`, тобто читає `.env`, а **не**
`.env.local`. Щоб накотити міграції на хмарну базу, `DATABASE_URL` треба задати
явно, і саме unpooled-рядок — pooler PgBouncer не тримає сесійні блокування,
потрібні міграціям:

```bash
vercel env pull .env.local
DATABASE_URL="<DATABASE_URL_UNPOOLED>" npx prisma migrate deploy
DATABASE_URL="<DATABASE_URL_UNPOOLED>" npx prisma db seed
```

Сід детермінований і зайняв ~111 с: 4 ЖК, 10 будинків, 22 секції, 244 поверхи,
1188 квартир, 20 комерційних приміщень, 12 новин, 6 акцій.

У рантаймі застосунок використовує пулований `DATABASE_URL` — це те, що потрібно
serverless-функціям.

## Деплой

```bash
vercel deploy --prod --yes
```

`postinstall` у [package.json](../package.json) робить `prisma generate`, тож
`src/generated` у репозиторії тримати не треба. Збірка ~1 хв.

## Перевірено на продакшні

- `/`, `/apartments`, `/projects/riva`, `/commercial`, `/news`, `/offers`,
  `/contacts`, `/apartments/compare`, `/robots.txt` — усі 200
- `/sitemap.xml` — 1256 `<loc>`, домен правильний
- canonical на головній — `https://oriel-peach.vercel.app`
- фільтри працюють: `?areaTo=32` дає 0 результатів, без фільтрів — 12 карток на сторінку
- сортування працює: `sort=price-asc` і `sort=price-desc` дають різні перші картки

## Локальна розробка після підключення Neon

`vercel integration add neon` перезаписав `.env.local`, а Next.js читає його
поверх `.env`. Тобто `npm run dev` тепер ходить у Neon, а не в Docker. Дані
однакові (той самий сід). Щоб повернутися на локальний Postgres — видалити
`.env.local` або закоментувати в ньому `DATABASE_URL`.
