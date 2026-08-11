'use client';

import { Checkbox } from '@/components/ui/checkbox';
import { RangeSlider } from '@/components/ui/range-slider';
import type { useApartmentFilters } from '@/features/apartment-search/use-apartment-filters';
import { APARTMENT_STATUS_LABEL } from '@/components/ui/apartment-status';
import { VIEW_LABEL } from '@/lib/search/apartment-params';
import { formatArea, formatPriceShort, formatRooms } from '@/lib/utils/format';
import type { ApartmentFacets } from '@/server/queries/apartments';

type FilterPanelProps = {
  facets: ApartmentFacets;
  filters: ReturnType<typeof useApartmentFilters>;
};

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-7 last:border-b-0">
      <h3 className="eyebrow">{title}</h3>
      {children}
    </section>
  );
}

export function FilterPanel({ facets, filters }: FilterPanelProps) {
  const { draft, apply, toggleList, toggleRoom } = filters;

  return (
    <div className="flex flex-col gap-7">
      <Group title="Житловий комплекс">
        <div className="flex flex-col">
          {facets.projects.map((project) => (
            <Checkbox
              key={project.slug}
              label={project.name}
              count={project.count}
              checked={draft.project.includes(project.slug)}
              onChange={() => toggleList('project', project.slug)}
            />
          ))}
        </div>
      </Group>

      <Group title="Кімнатність">
        <div className="flex flex-wrap gap-2">
          {facets.rooms.map((room) => {
            const isActive = draft.rooms.includes(room.value);

            return (
              <button
                key={room.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => toggleRoom(room.value)}
                className={
                  'inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-[var(--radius-full)] border px-4 text-[0.875rem] transition-colors duration-[var(--dur-fast)] ' +
                  (isActive
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                    : 'border-[var(--border-subtle)] hover:border-[var(--accent)]')
                }
              >
                {room.value === 0 ? 'Студія' : room.value}
                <span className="tabular text-[0.6875rem] opacity-65">{room.count}</span>
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Вартість">
        <RangeSlider
          label="Ціна, ₴"
          min={facets.price.min}
          max={facets.price.max}
          step={50_000}
          value={[draft.priceFrom ?? facets.price.min, draft.priceTo ?? facets.price.max]}
          formatValue={(value) => formatPriceShort(value * 100)}
          onChange={([from, to]) =>
            apply({
              priceFrom: from === facets.price.min ? undefined : from,
              priceTo: to === facets.price.max ? undefined : to,
            })
          }
        />
      </Group>

      <Group title="Площа">
        <RangeSlider
          label="Площа, м²"
          min={facets.area.min}
          max={facets.area.max}
          step={1}
          value={[draft.areaFrom ?? facets.area.min, draft.areaTo ?? facets.area.max]}
          formatValue={(value) => formatArea(value)}
          onChange={([from, to]) =>
            apply({
              areaFrom: from === facets.area.min ? undefined : from,
              areaTo: to === facets.area.max ? undefined : to,
            })
          }
        />
      </Group>

      <Group title="Поверх">
        <RangeSlider
          label="Поверх"
          min={facets.floor.min}
          max={facets.floor.max}
          step={1}
          value={[draft.floorFrom ?? facets.floor.min, draft.floorTo ?? facets.floor.max]}
          formatValue={(value) => String(value)}
          onChange={([from, to]) =>
            apply({
              floorFrom: from === facets.floor.min ? undefined : from,
              floorTo: to === facets.floor.max ? undefined : to,
            })
          }
        />
      </Group>

      <Group title="Вид з вікон">
        <div className="flex flex-col">
          {facets.views.map((view) => (
            <Checkbox
              key={view.value}
              label={VIEW_LABEL[view.value] ?? view.value}
              count={view.count}
              checked={draft.view.includes(view.value)}
              onChange={() => toggleList('view', view.value)}
            />
          ))}
        </div>
      </Group>

      <Group title="Особливості">
        <div className="flex flex-col">
          <Checkbox
            label="З балконом"
            checked={draft.balcony === true}
            onChange={(checked) =>
              apply({ balcony: checked ? true : undefined }, { immediate: true })
            }
          />
          <Checkbox
            label="З терасою"
            checked={draft.terrace === true}
            onChange={(checked) =>
              apply({ terrace: checked ? true : undefined }, { immediate: true })
            }
          />
          <Checkbox
            label="Дворівнева"
            checked={draft.duplex === true}
            onChange={(checked) =>
              apply({ duplex: checked ? true : undefined }, { immediate: true })
            }
          />
        </div>
      </Group>

      <Group title="Статус">
        <div className="flex flex-col">
          {facets.statuses.map((status) => (
            <Checkbox
              key={status.value}
              label={APARTMENT_STATUS_LABEL[status.value]}
              count={status.count}
              checked={draft.status.includes(status.value)}
              onChange={() => toggleList('status', status.value)}
            />
          ))}
        </div>
      </Group>

      <p className="text-[0.75rem] text-[var(--text-muted)]">
        Приклад посилання з фільтрами: <code>/apartments?rooms=2&amp;project=verde</code> — стан
        фільтрів зберігається в адресі, тож результат можна переслати.
      </p>

      <span className="sr-only" aria-live="polite">
        {draft.rooms.length > 0 ? `Обрано: ${draft.rooms.map(formatRooms).join(', ')}` : ''}
      </span>
    </div>
  );
}
