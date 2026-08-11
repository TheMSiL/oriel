'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { X } from 'lucide-react';
import { useCallback } from 'react';

import { COMMERCIAL_PURPOSE_LABEL } from '@/components/commercial/commercial-card';
import { cn } from '@/lib/utils/cn';
import type { CommercialPurpose } from '@/types';

type Facets = {
  purposes: { value: CommercialPurpose; count: number }[];
  projects: { slug: string; name: string; count: number }[];
};

/** Фільтри комерції. Стан у URL — як і в каталозі квартир. */
export function CommercialFilters({ facets }: { facets: Facets }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const listOf = (key: string) =>
    (searchParams.get(key) ?? '')
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean);

  const activeProjects = listOf('project');
  const activePurposes = listOf('purpose').map((value) => value.toUpperCase());

  const toggle = useCallback(
    (key: string, value: string, current: string[]) => {
      const next = new URLSearchParams(searchParams.toString());
      const updated = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value];

      if (updated.length === 0) next.delete(key);
      else next.set(key, updated.join(','));

      const query = next.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  const hasFilters = activeProjects.length > 0 || activePurposes.length > 0;

  const chipClass = (isActive: boolean) =>
    cn(
      'inline-flex h-11 shrink-0 items-center gap-2 rounded-[var(--radius-full)] border px-5 text-[0.875rem] transition-colors duration-[var(--dur-fast)]',
      isActive
        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
        : 'border-[var(--border-subtle)] hover:border-[var(--accent)]',
    );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3">
        <span className="eyebrow">Призначення</span>
        <div
          role="group"
          aria-label="Призначення"
          className="no-scrollbar flex gap-2 overflow-x-auto pb-1"
        >
          {facets.purposes.map((purpose) => {
            const isActive = activePurposes.includes(purpose.value);

            return (
              <button
                key={purpose.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => toggle('purpose', purpose.value, activePurposes)}
                className={chipClass(isActive)}
              >
                {COMMERCIAL_PURPOSE_LABEL[purpose.value]}
                <span className="tabular text-[0.6875rem] opacity-70">{purpose.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <span className="eyebrow">Житловий комплекс</span>
        <div
          role="group"
          aria-label="Житловий комплекс"
          className="no-scrollbar flex gap-2 overflow-x-auto pb-1"
        >
          {facets.projects.map((project) => {
            const isActive = activeProjects.includes(project.slug);

            return (
              <button
                key={project.slug}
                type="button"
                aria-pressed={isActive}
                onClick={() => toggle('project', project.slug, activeProjects)}
                className={chipClass(isActive)}
              >
                {project.name}
                <span className="tabular text-[0.6875rem] opacity-70">{project.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {hasFilters ? (
        <button
          type="button"
          onClick={() => router.replace(pathname, { scroll: false })}
          className="inline-flex items-center gap-1.5 self-start text-[0.8125rem] text-[var(--text-muted)] underline underline-offset-4 transition-colors hover:text-[var(--accent)]"
        >
          <X className="size-3.5" aria-hidden />
          Скинути фільтри
        </button>
      ) : null}
    </div>
  );
}
