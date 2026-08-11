import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { NEWS_CATEGORY_LABEL } from '@/components/home/sections';
import { JsonLd } from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { SectionHeading } from '@/components/ui/section-heading';
import { articleJsonLd, breadcrumbJsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';
import { formatDate, plural } from '@/lib/utils/format';
import { getNewsArticle, getNewsSlugs, getRelatedNews } from '@/server/queries/news';

export const revalidate = 1800;

type PageProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const slugs = await getNewsSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getNewsArticle(slug);

  if (!article) {
    return buildMetadata({
      title: 'Статтю не знайдено',
      description: 'Сторінку не знайдено.',
      path: `/news/${slug}`,
      noindex: true,
    });
  }

  return buildMetadata({
    title: article.seoTitle ?? article.title,
    description: article.seoDescription ?? article.excerpt,
    path: `/news/${article.slug}`,
    image: article.coverImage,
    type: 'article',
    publishedTime: article.publishedAt,
  });
}

export default async function NewsArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = await getNewsArticle(slug);

  if (!article) notFound();

  const related = await getRelatedNews(article.slug, article.category, 3);
  const paragraphs = article.content.split('\n\n');

  return (
    <>
      <JsonLd
        data={[
          articleJsonLd(article),
          breadcrumbJsonLd([
            { name: 'Головна', path: '/' },
            { name: 'Новини', path: '/news' },
            { name: article.title, path: `/news/${article.slug}` },
          ]),
        ]}
      />

      <article>
        <Container size="narrow" className="pt-[calc(var(--header-h)+1.75rem)]">
          <Breadcrumbs
            className="mb-8"
            items={[
              { label: 'Головна', href: '/' },
              { label: 'Новини', href: '/news' },
              { label: NEWS_CATEGORY_LABEL[article.category] },
            ]}
          />

          <header className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center gap-3 text-[0.8125rem] text-[var(--text-muted)]">
              <span className="tracking-[0.14em] text-[var(--accent)] uppercase">
                {NEWS_CATEGORY_LABEL[article.category]}
              </span>
              <span aria-hidden>·</span>
              <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
              <span aria-hidden>·</span>
              <span>
                {article.readMinutes}{' '}
                {plural(article.readMinutes, ['хвилина', 'хвилини', 'хвилин'])} читання
              </span>
            </div>

            <h1 className="type-display">{article.title}</h1>
            <p className="type-lead text-[var(--text-secondary)]">{article.excerpt}</p>
          </header>
        </Container>

        <Container size="wide" className="my-12 lg:my-16">
          <figure className="relative aspect-[16/9] overflow-hidden bg-[var(--color-gray-light)]">
            <Image
              src={article.coverImage}
              alt={article.coverAlt}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          </figure>
        </Container>

        <Container size="narrow" className="pb-14">
          <div className="flex flex-col gap-6">
            {paragraphs.map((paragraph) => (
              <p
                key={paragraph.slice(0, 32)}
                className="text-[1.0625rem] text-[var(--text-secondary)]"
              >
                {paragraph}
              </p>
            ))}
          </div>

          {article.projectSlug && article.projectName ? (
            <div className="mt-12 flex flex-col gap-4 border-l-2 border-[var(--accent)] bg-[var(--bg-alt)] px-6 py-6">
              <p className="text-[0.9375rem] text-[var(--text-secondary)]">
                Матеріал стосується житлового комплексу {article.projectName}.
              </p>
              <div className="flex flex-wrap gap-3">
                <ButtonLink href={`/projects/${article.projectSlug}`} variant="secondary" size="sm">
                  Про комплекс
                </ButtonLink>
                <ButtonLink
                  href={`/projects/${article.projectSlug}/apartments`}
                  variant="ghost"
                  size="sm"
                >
                  Обрати квартиру
                </ButtonLink>
              </div>
            </div>
          ) : null}
        </Container>
      </article>

      {related.length > 0 ? (
        <Container size="wide" className="pb-12">
          <SectionHeading eyebrow="Читайте також" title="Схожі матеріали" level="h3" />

          <ul className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <li key={item.id}>
                <article className="group flex flex-col gap-4">
                  <Link href={`/news/${item.slug}`} className="flex flex-col gap-4">
                    <div className="relative aspect-[3/2] overflow-hidden bg-[var(--color-gray-light)]">
                      <Image
                        src={item.coverImage}
                        alt={item.coverAlt}
                        fill
                        sizes="(min-width: 1024px) 32vw, 100vw"
                        className="object-cover transition-transform duration-[1000ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
                      />
                    </div>
                    <time
                      dateTime={item.publishedAt}
                      className="text-[0.75rem] text-[var(--text-muted)]"
                    >
                      {formatDate(item.publishedAt)}
                    </time>
                    <h3 className="text-[1.0625rem] font-medium transition-colors group-hover:text-[var(--accent)]">
                      {item.title}
                    </h3>
                  </Link>
                </article>
              </li>
            ))}
          </ul>
        </Container>
      ) : null}
    </>
  );
}
