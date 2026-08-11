import Link from 'next/link';

import { cn } from '@/lib/utils/cn';

export type Crumb = {
  label: string;
  href?: string;
};

type BreadcrumbsProps = {
  items: Crumb[];
  tone?: 'default' | 'inverse';
  className?: string;
};

export function Breadcrumbs({ items, tone = 'default', className }: BreadcrumbsProps) {
  const inverse = tone === 'inverse';

  return (
    <nav aria-label="Навігаційний ланцюжок" className={className}>
      <ol
        className={cn(
          'flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.8125rem]',
          inverse ? 'text-[var(--text-inverse-muted)]' : 'text-[var(--text-muted)]',
        )}
      >
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-2">
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className={cn(
                    'transition-colors duration-[var(--dur-fast)]',
                    inverse ? 'hover:text-[var(--text-inverse)]' : 'hover:text-[var(--accent)]',
                  )}
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className={inverse ? 'text-[var(--text-inverse)]' : 'text-[var(--text-primary)]'}
                >
                  {item.label}
                </span>
              )}
              {!isLast ? <span aria-hidden>/</span> : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
