'use client';

import { LayoutGrid, Rows3, SlidersHorizontal, X } from 'lucide-react';
import { useMemo, useState } from 'react';

import { ApartmentCard } from '@/components/apartments/apartment-card';
import { CompareToggle } from '@/features/apartment-comparison/compare-toggle';
import { Button } from '@/components/ui/button';
import { ButtonLink } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';
import { EmptyState } from '@/components/ui/empty-state';
import { Select } from '@/components/ui/select';
import { FilterPanel } from '@/features/apartment-search/filter-panel';
import { useApartmentFilters } from '@/features/apartment-search/use-apartment-filters';
import { APARTMENT_STATUS_LABEL } from '@/components/ui/apartment-status';
import {
  SORT_LABEL,
  SORT_OPTIONS,
  VIEW_LABEL,
  hasActiveFilters,
  type SortOption,
} from '@/lib/search/apartment-params';
import { cn } from '@/lib/utils/cn';
import { formatArea, formatPriceShort, formatRooms, plural } from '@/lib/utils/format';
import type { ApartmentFacets } from '@/server/queries/apartments';
import type { ApartmentCardDto } from '@/types';

type CatalogProps = {
  apartments: ApartmentCardDto[];
  total: number;
  facets: ApartmentFacets;
  /** Пагінація рендериться на сервері й передається слотом */
  pagination?: React.ReactNode;
};

export function ApartmentCatalog({ apartments, total, facets, pagination }: CatalogProps) {
  const filters = useApartmentFilters();
  const { draft, apply, reset, toggleList, toggleRoom } = filters;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');

  const active = hasActiveFilters(draft);

  const chips = useMemo(() => {
    const items: { key: string; label: string; onRemove: () => void }[] = [];

    for (const slug of draft.project) {
      const project = facets.projects.find((item) => item.slug === slug);
      items.push({
        key: `project-${slug}`,
        label: project?.name ?? slug,
        onRemove: () => toggleList('project', slug),
      });
    }

    for (const room of draft.rooms) {
      items.push({
        key: `rooms-${room}`,
        label: formatRooms(room),
        onRemove: () => toggleRoom(room),
      });
    }

    for (const view of draft.view) {
      items.push({
        key: `view-${view}`,
        label: VIEW_LABEL[view] ?? view,
        onRemove: () => toggleList('view', view),
      });
    }

    for (const status of draft.status) {
      items.push({
        key: `status-${status}`,
        label: APARTMENT_STATUS_LABEL[status],
        onRemove: () => toggleList('status', status),
      });
    }

    if (draft.priceFrom !== undefined || draft.priceTo !== undefined) {
      items.push({
        key: 'price',
        label: `${formatPriceShort((draft.priceFrom ?? facets.price.min) * 100)} — ${formatPriceShort((draft.priceTo ?? facets.price.max) * 100)}`,
        onRemove: () => apply({ priceFrom: undefined, priceTo: undefined }, { immediate: true }),
      });
    }

    if (draft.areaFrom !== undefined || draft.areaTo !== undefined) {
      items.push({
        key: 'area',
        label: `${formatArea(draft.areaFrom ?? facets.area.min)} — ${formatArea(draft.areaTo ?? facets.area.max)}`,
        onRemove: () => apply({ areaFrom: undefined, areaTo: undefined }, { immediate: true }),
      });
    }

    if (draft.floorFrom !== undefined || draft.floorTo !== undefined) {
      items.push({
        key: 'floor',
        label: `Поверх ${draft.floorFrom ?? facets.floor.min}–${draft.floorTo ?? facets.floor.max}`,
        onRemove: () => apply({ floorFrom: undefined, floorTo: undefined }, { immediate: true }),
      });
    }

    if (draft.balcony) {
      items.push({
        key: 'balcony',
        label: 'З балконом',
        onRemove: () => apply({ balcony: undefined }, { immediate: true }),
      });
    }
    if (draft.terrace) {
      items.push({
        key: 'terrace',
        label: 'З терасою',
        onRemove: () => apply({ terrace: undefined }, { immediate: true }),
      });
    }
    if (draft.duplex) {
      items.push({
        key: 'duplex',
        label: 'Дворівнева',
        onRemove: () => apply({ duplex: undefined }, { immediate: true }),
      });
    }

    return items;
  }, [draft, facets, apply, toggleList, toggleRoom]);

  return (
    <div className="grid gap-10 lg:grid-cols-[280px_1fr] lg:gap-10">
      <aside className="hidden lg:block">
        <div className="sticky top-[calc(var(--header-h-compact)+2rem)] max-h-[calc(100svh-var(--header-h-compact)-4rem)] overflow-y-auto pr-2">
          <FilterPanel facets={facets} filters={filters} />
        </div>
      </aside>

      <div className="flex flex-col gap-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-[0.9375rem] text-[var(--text-secondary)]">
            <span className="tabular font-medium text-[var(--text-primary)]">{total}</span>{' '}
            {plural(total, ['квартира', 'квартири', 'квартир'])}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              className="lg:hidden"
              onClick={() => setDrawerOpen(true)}
            >
              <SlidersHorizontal className="size-4" aria-hidden />
              Фільтри
              {chips.length > 0 ? (
                <span className="tabular ml-1 inline-flex size-5 items-center justify-center rounded-full bg-[var(--accent)] text-[0.6875rem] text-[var(--accent-contrast)]">
                  {chips.length}
                </span>
              ) : null}
            </Button>

            <Select
              size="sm"
              className="min-w-[200px]"
              value={draft.sort}
              onChange={(value) => apply({ sort: value as SortOption }, { immediate: true })}
              options={SORT_OPTIONS.map((option) => ({ value: option, label: SORT_LABEL[option] }))}
            />

            <div
              className="hidden items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-1 sm:flex"
              role="group"
              aria-label="Вигляд списку"
            >
              <button
                type="button"
                aria-pressed={layout === 'grid'}
                onClick={() => setLayout('grid')}
                aria-label="Сітка"
                className={cn(
                  'inline-flex size-9 items-center justify-center rounded-[var(--radius-xs)] transition-colors',
                  layout === 'grid'
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
                )}
              >
                <LayoutGrid className="size-4" aria-hidden />
              </button>
              <button
                type="button"
                aria-pressed={layout === 'list'}
                onClick={() => setLayout('list')}
                aria-label="Список"
                className={cn(
                  'inline-flex size-9 items-center justify-center rounded-[var(--radius-xs)] transition-colors',
                  layout === 'list'
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
                )}
              >
                <Rows3 className="size-4" aria-hidden />
              </button>
            </div>
          </div>
        </div>

        {chips.length > 0 ? (
          <ul className="flex flex-wrap items-center gap-2">
            {chips.map((chip) => (
              <li key={chip.key}>
                <button
                  type="button"
                  onClick={chip.onRemove}
                  className="inline-flex h-9 items-center gap-2 rounded-[var(--radius-full)] bg-[var(--accent-soft)] px-3.5 text-[0.8125rem] text-[var(--accent-hover)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)]"
                >
                  {chip.label}
                  <X className="size-3.5" aria-hidden />
                  <span className="sr-only">— прибрати фільтр</span>
                </button>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={reset}
                className="inline-flex h-9 items-center px-2 text-[0.8125rem] text-[var(--text-muted)] underline underline-offset-4 transition-colors hover:text-[var(--accent)]"
              >
                Скинути все
              </button>
            </li>
          </ul>
        ) : null}

        {apartments.length === 0 ? (
          <EmptyState
            title="За такими параметрами квартир немає"
            description={
              active
                ? 'Спробуйте розширити діапазон ціни або площі — часто саме вони відсікають найбільше варіантів.'
                : 'Зараз у продажу немає жодної квартири. Залиште контакти, і ми повідомимо про старт продажів.'
            }
            action={
              active ? (
                <Button onClick={reset}>Скинути фільтри</Button>
              ) : (
                <ButtonLink href="/contacts">Залишити заявку</ButtonLink>
              )
            }
            secondaryAction={
              <ButtonLink href="/projects" variant="ghost">
                Дивитись комплекси
              </ButtonLink>
            }
          />
        ) : (
          <ul
            className={cn(
              'grid gap-5',
              layout === 'grid' ? 'sm:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1',
            )}
          >
            {apartments.map((apartment) => (
              <li key={apartment.id}>
                <ApartmentCard
                  apartment={apartment}
                  layout={layout}
                  action={<CompareToggle apartment={apartment} variant="icon" />}
                />
              </li>
            ))}
          </ul>
        )}

        {pagination}
      </div>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Фільтри"
        side="left"
        footer={
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={reset}>
              Скинути
            </Button>
            <Button className="flex-1" onClick={() => setDrawerOpen(false)}>
              Показати {total}
            </Button>
          </div>
        }
      >
        <FilterPanel facets={facets} filters={filters} />
      </Drawer>
    </div>
  );
}
