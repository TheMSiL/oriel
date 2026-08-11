import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { cn } from '@/lib/utils/cn';

type PaginationProps = {
  page: number;
  pageCount: number;
  /** Будує URL сторінки зі збереженням активних фільтрів */
  hrefForPage: (page: number) => string;
  className?: string;
};

/** Формує послідовність номерів із «…» для великих наборів. */
export function buildPageSequence(page: number, pageCount: number): (number | 'gap')[] {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }

  const pages = new Set<number>([1, pageCount, page, page - 1, page + 1]);
  const sorted = [...pages]
    .filter((value) => value >= 1 && value <= pageCount)
    .sort((a, b) => a - b);

  const result: (number | 'gap')[] = [];
  let previous = 0;

  for (const value of sorted) {
    if (previous && value - previous > 1) result.push('gap');
    result.push(value);
    previous = value;
  }

  return result;
}

export function Pagination({ page, pageCount, hrefForPage, className }: PaginationProps) {
  if (pageCount <= 1) return null;

  const sequence = buildPageSequence(page, pageCount);
  const itemClass =
    'inline-flex h-11 min-w-11 items-center justify-center px-3 text-[0.875rem] tabular ' +
    'border transition-colors duration-[var(--dur-fast)]';

  return (
    <nav aria-label="Пагінація" className={cn('flex items-center justify-center gap-2', className)}>
      {page > 1 ? (
        <Link
          href={hrefForPage(page - 1)}
          rel="prev"
          aria-label="Попередня сторінка"
          className={cn(itemClass, 'border-[var(--border-subtle)] hover:border-[var(--accent)]')}
        >
          <ChevronLeft className="size-4" aria-hidden />
        </Link>
      ) : (
        <span
          aria-hidden
          className={cn(itemClass, 'border-transparent text-[var(--text-muted)] opacity-40')}
        >
          <ChevronLeft className="size-4" />
        </span>
      )}

      <ul className="flex items-center gap-1">
        {sequence.map((item, index) =>
          item === 'gap' ? (
            <li key={`gap-${index}`} className="px-1 text-[var(--text-muted)]">
              …
            </li>
          ) : (
            <li key={item}>
              <Link
                href={hrefForPage(item)}
                aria-current={item === page ? 'page' : undefined}
                className={cn(
                  itemClass,
                  item === page
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                    : 'border-[var(--border-subtle)] hover:border-[var(--accent)]',
                )}
              >
                {item}
              </Link>
            </li>
          ),
        )}
      </ul>

      {page < pageCount ? (
        <Link
          href={hrefForPage(page + 1)}
          rel="next"
          aria-label="Наступна сторінка"
          className={cn(itemClass, 'border-[var(--border-subtle)] hover:border-[var(--accent)]')}
        >
          <ChevronRight className="size-4" aria-hidden />
        </Link>
      ) : (
        <span
          aria-hidden
          className={cn(itemClass, 'border-transparent text-[var(--text-muted)] opacity-40')}
        >
          <ChevronRight className="size-4" />
        </span>
      )}
    </nav>
  );
}
