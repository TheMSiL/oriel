import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

import { NEWS_CATEGORY_LABEL } from '@/components/home/sections';
import { JsonLd } from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { EmptyState } from '@/components/ui/empty-state';
import { SectionHeading } from '@/components/ui/section-heading';
import { breadcrumbJsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';
import { cn } from '@/lib/utils/cn';
import { formatDate, plural } from '@/lib/utils/format';
import { getNewsCategoriesWithCount, getNewsList } from '@/server/queries/news';
import type { NewsCategory } from '@/types';

export const revalidate = 1800;

const CATEGORIES: NewsCategory[] = [
  'COMPANY',
  'CONSTRUCTION',
  'NEW_PROJECTS',
  'PROMOTIONS',
  'ARCHITECTURE',
  'LIFESTYLE',
];

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export const metadata: Metadata = buildMetadata({
  title: 'Новини ORIEL',
  description:
    'Хід будівництва, архітектурні рішення, нові проєкти та спеціальні умови ORIEL. Матеріали від команди девелопера.',
  path: '/news',
});

export default async function NewsPage({ searchParams }: PageProps) {
  const raw = await searchParams;
  const categoryRaw = (Array.isArray(raw.category) ? raw.category[0] : raw.category)?.toUpperCase();
  const category = CATEGORIES.includes(categoryRaw as NewsCategory)
    ? (categoryRaw as NewsCategory)
    : undefined;

  const [articles, counts] = await Promise.all([
    getNewsList(category),
    getNewsCategoriesWithCount(),
  ]);

  const [lead, ...rest] = articles;

  const chip = (isActive: boolean) =>
    cn(
      'inline-flex h-11 shrink-0 items-center gap-2 rounded-[var(--radius-full)] border px-5 text-[0.875rem] transition-colors duration-[var(--dur-fast)]',
      isActive
        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
        : 'border-[var(--border-subtle)] hover:border-[var(--accent)]',
    );

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Головна', path: '/' },
          { name: 'Новини', path: '/news' },
        ])}
      />

      <Container size="wide" className="pt-[calc(var(--header-h)+2rem)] pb-12">
        <Breadcrumbs
          className="mb-8"
          items={[{ label: 'Головна', href: '/' }, { label: 'Новини' }]}
        />

        <SectionHeading
          eyebrow="Новини"
          level="h1"
          title="Що відбувається на майданчиках"
          description="Звіти з будівництва, архітектурні рішення й умови придбання — від команди, яка веде проєкти."
          className="mb-12"
        />

        <div
          role="group"
          aria-label="Категорії новин"
          className="no-scrollbar mb-10 flex gap-2 overflow-x-auto pb-1"
        >
          <Link href="/news" className={chip(!category)}>
            Усі
            <span className="tabular text-[0.6875rem] opacity-70">
              {counts.reduce((sum, item) => sum + item.count, 0)}
            </span>
          </Link>
          {CATEGORIES.map((item) => {
            const count = counts.find((entry) => entry.category === item)?.count ?? 0;
            if (count === 0) return null;

            return (
              <Link
                key={item}
                href={`/news?category=${item.toLowerCase()}`}
                className={chip(category === item)}
              >
                {NEWS_CATEGORY_LABEL[item]}
                <span className="tabular text-[0.6875rem] opacity-70">{count}</span>
              </Link>
            );
          })}
        </div>

        {articles.length === 0 ? (
          <EmptyState
            title="У цій категорії поки порожньо"
            description="Оберіть іншу категорію або перегляньте всі матеріали."
            action={<ButtonLink href="/news">Усі новини</ButtonLink>}
          />
        ) : (
          <div className="flex flex-col gap-9">
            {lead ? (
              <article className="group relative grid overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-elevated)] lg:grid-cols-[1.15fr_0.85fr]">
                <div className="relative aspect-[16/10] overflow-hidden bg-[var(--bg-base)] lg:aspect-auto lg:min-h-[420px]">
                  <Image
                    src={lead.coverImage}
                    alt={lead.coverAlt}
                    fill
                    priority
                    sizes="(min-width: 1024px) 55vw, 100vw"
                    className="object-cover transition-transform duration-[1000ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.03]"
                  />
                </div>

                <div className="flex flex-col justify-center gap-5 p-8 lg:p-12">
                  <div className="flex items-center gap-3 text-[0.75rem] text-[var(--text-muted)]">
                    <span className="tracking-[0.14em] text-[var(--accent)] uppercase">
                      {NEWS_CATEGORY_LABEL[lead.category]}
                    </span>
                    <span aria-hidden>·</span>
                    <time dateTime={lead.publishedAt}>{formatDate(lead.publishedAt)}</time>
                  </div>

                  <h2 className="type-h2">
                    <Link
                      href={`/news/${lead.slug}`}
                      className="after:absolute after:inset-0 focus-visible:outline-none"
                    >
                      {lead.title}
                    </Link>
                  </h2>

                  <p className="measure text-[var(--text-secondary)]">{lead.excerpt}</p>

                  <p className="text-[0.8125rem] text-[var(--text-muted)]">
                    {lead.readMinutes} {plural(lead.readMinutes, ['хвилина', 'хвилини', 'хвилин'])}{' '}
                    читання
                  </p>
                </div>
              </article>
            ) : null}

            <ul className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((article) => (
                <li key={article.id}>
                  <article className="group flex flex-col gap-5">
                    <Link
                      href={`/news/${article.slug}`}
                      className="flex flex-col gap-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
                    >
                      <div className="relative aspect-[3/2] overflow-hidden bg-[var(--color-gray-light)]">
                        <Image
                          src={article.coverImage}
                          alt={article.coverAlt}
                          fill
                          sizes="(min-width: 1024px) 32vw, 100vw"
                          className="object-cover transition-transform duration-[1000ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
                        />
                      </div>

                      <div className="flex items-center gap-3 text-[0.75rem] text-[var(--text-muted)]">
                        <span className="tracking-[0.14em] text-[var(--accent)] uppercase">
                          {NEWS_CATEGORY_LABEL[article.category]}
                        </span>
                        <span aria-hidden>·</span>
                        <time dateTime={article.publishedAt}>
                          {formatDate(article.publishedAt)}
                        </time>
                      </div>

                      <h2 className="type-h3 transition-colors duration-[var(--dur-fast)] group-hover:text-[var(--accent)]">
                        {article.title}
                      </h2>
                      <p className="text-[0.9375rem] text-[var(--text-secondary)]">
                        {article.excerpt}
                      </p>
                    </Link>
                  </article>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Container>
    </>
  );
}
