import 'server-only';

import { cache } from 'react';

import { prisma } from '@/lib/db';
import type { NewsArticleDto, NewsCardDto, NewsCategory } from '@/types';

const CARD_SELECT = {
  id: true,
  slug: true,
  title: true,
  excerpt: true,
  category: true,
  coverImage: true,
  coverAlt: true,
  publishedAt: true,
  readMinutes: true,
  project: { select: { name: true } },
} as const;

type CardRow = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: NewsCategory;
  coverImage: string;
  coverAlt: string;
  publishedAt: Date;
  readMinutes: number;
  project: { name: string } | null;
};

function toCard(row: CardRow): NewsCardDto {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    category: row.category,
    coverImage: row.coverImage,
    coverAlt: row.coverAlt,
    publishedAt: row.publishedAt.toISOString(),
    readMinutes: row.readMinutes,
    projectName: row.project?.name ?? null,
  };
}

export const getLatestNews = cache(async (limit = 3): Promise<NewsCardDto[]> => {
  const rows = await prisma.newsArticle.findMany({
    where: { isPublished: true },
    orderBy: { publishedAt: 'desc' },
    take: limit,
    select: CARD_SELECT,
  });

  return rows.map(toCard);
});

export const getNewsList = cache(async (category?: NewsCategory): Promise<NewsCardDto[]> => {
  const rows = await prisma.newsArticle.findMany({
    where: { isPublished: true, ...(category ? { category } : {}) },
    orderBy: { publishedAt: 'desc' },
    select: CARD_SELECT,
  });

  return rows.map(toCard);
});

export const getNewsCategoriesWithCount = cache(async () => {
  const rows = await prisma.newsArticle.groupBy({
    by: ['category'],
    where: { isPublished: true },
    _count: { _all: true },
  });

  return rows.map((row) => ({ category: row.category, count: row._count._all }));
});

export const getNewsSlugs = cache(async (): Promise<string[]> => {
  const rows = await prisma.newsArticle.findMany({
    where: { isPublished: true },
    select: { slug: true },
  });
  return rows.map((row) => row.slug);
});

export const getNewsArticle = cache(async (slug: string): Promise<NewsArticleDto | null> => {
  const row = await prisma.newsArticle.findFirst({
    where: { slug, isPublished: true },
    include: { project: { select: { name: true, slug: true } } },
  });

  if (!row) return null;

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    category: row.category,
    coverImage: row.coverImage,
    coverAlt: row.coverAlt,
    publishedAt: row.publishedAt.toISOString(),
    readMinutes: row.readMinutes,
    projectName: row.project?.name ?? null,
    projectSlug: row.project?.slug ?? null,
    content: row.content,
    gallery: row.gallery,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
  };
});

/** Схожі статті: спершу тієї ж категорії, потім найсвіжіші. */
export const getRelatedNews = cache(
  async (slug: string, category: NewsCategory, limit = 3): Promise<NewsCardDto[]> => {
    const sameCategory = await prisma.newsArticle.findMany({
      where: { isPublished: true, category, slug: { not: slug } },
      orderBy: { publishedAt: 'desc' },
      take: limit,
      select: CARD_SELECT,
    });

    if (sameCategory.length >= limit) return sameCategory.map(toCard);

    const rest = await prisma.newsArticle.findMany({
      where: {
        isPublished: true,
        slug: { notIn: [slug, ...sameCategory.map((row) => row.slug)] },
      },
      orderBy: { publishedAt: 'desc' },
      take: limit - sameCategory.length,
      select: CARD_SELECT,
    });

    return [...sameCategory, ...rest].map(toCard);
  },
);
