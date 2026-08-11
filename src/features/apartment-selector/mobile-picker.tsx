'use client';

import { Check, ChevronRight } from 'lucide-react';

import { useSelectorNavigation } from '@/features/apartment-selector/use-selector-navigation';
import { cn } from '@/lib/utils/cn';
import { formatPriceShort, plural } from '@/lib/utils/format';
import type { BuildingDto, FloorSummaryDto, SectionDto } from '@/types';

type MobilePickerProps = {
  buildings: BuildingDto[];
  sections: SectionDto[];
  floors: FloorSummaryDto[];
  activeBuildingCode: string | null;
  activeSectionCode: string | null;
  activeFloorNumber: number | null;
};

/**
 * Мобільний сценарій вибору: будинок → секція → поверх.
 *
 * Це не «стиснутий фасад», а окремий послідовний інтерфейс —
 * фасад на 375 px нечитабельний і не дає влучити пальцем у поверх.
 */
export function MobilePicker({
  buildings,
  sections,
  floors,
  activeBuildingCode,
  activeSectionCode,
  activeFloorNumber,
}: MobilePickerProps) {
  const { go } = useSelectorNavigation();

  return (
    <div className="flex flex-col gap-8 lg:hidden">
      <Step
        index={1}
        title="Будинок"
        value={buildings.find((item) => item.code === activeBuildingCode)?.name ?? null}
      >
        <ul className="flex flex-col divide-y divide-[var(--border-subtle)]">
          {buildings.map((building) => (
            <li key={building.id}>
              <PickerRow
                label={building.name}
                hint={`${building.floorsCount} поверхів · ${building.sectionsCount} ${plural(building.sectionsCount, ['секція', 'секції', 'секцій'])}`}
                count={building.availableCount}
                priceFrom={building.priceFromMinor}
                selected={building.code === activeBuildingCode}
                onSelect={() => go({ building: building.code })}
              />
            </li>
          ))}
        </ul>
      </Step>

      {activeBuildingCode && sections.length > 0 ? (
        <Step
          index={2}
          title="Секція"
          value={sections.find((item) => item.code === activeSectionCode)?.name ?? null}
        >
          <ul className="grid grid-cols-2 gap-3">
            {sections.map((section) => (
              <li key={section.id}>
                <button
                  type="button"
                  onClick={() => go({ section: section.code })}
                  aria-pressed={section.code === activeSectionCode}
                  className={cn(
                    'flex min-h-[76px] w-full flex-col justify-center gap-1 border px-4 py-3 text-left transition-colors duration-[var(--dur-fast)]',
                    section.code === activeSectionCode
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-subtle)]',
                  )}
                >
                  <span className="text-[0.9375rem]">{section.name}</span>
                  <span className="tabular text-[0.75rem] text-[var(--text-muted)]">
                    {section.availableCount} вільно
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Step>
      ) : null}

      {activeSectionCode && floors.length > 0 ? (
        <Step
          index={3}
          title="Поверх"
          value={activeFloorNumber ? `${activeFloorNumber} поверх` : null}
        >
          <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {[...floors].reverse().map((floor) => {
              const soldOut = floor.availableCount === 0;

              return (
                <li key={floor.id}>
                  <button
                    type="button"
                    onClick={() => go({ floor: String(floor.number) })}
                    aria-pressed={floor.number === activeFloorNumber}
                    aria-label={`Поверх ${floor.number}, ${floor.availableCount} вільних квартир`}
                    className={cn(
                      'flex min-h-[56px] w-full flex-col items-center justify-center gap-0.5 border transition-colors duration-[var(--dur-fast)]',
                      floor.number === activeFloorNumber
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                        : soldOut
                          ? 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                          : 'border-[var(--border-subtle)]',
                    )}
                  >
                    <span className="tabular text-[1rem]">{floor.number}</span>
                    <span className="tabular text-[0.625rem] opacity-70">
                      {soldOut ? '—' : floor.availableCount}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Step>
      ) : null}
    </div>
  );
}

function Step({
  index,
  title,
  value,
  children,
}: {
  index: number;
  title: string;
  value: string | null;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <header className="flex items-baseline gap-3">
        <span
          aria-hidden
          className={cn(
            'inline-flex size-7 shrink-0 items-center justify-center rounded-full border text-[0.75rem]',
            value
              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
              : 'border-[var(--border-strong)] text-[var(--text-muted)]',
          )}
        >
          {value ? <Check className="size-3.5" /> : index}
        </span>
        <h3 className="text-[1.0625rem] font-medium">{title}</h3>
        {value ? <span className="text-[0.875rem] text-[var(--text-muted)]">{value}</span> : null}
      </header>

      {children}
    </section>
  );
}

function PickerRow({
  label,
  hint,
  count,
  priceFrom,
  selected,
  onSelect,
}: {
  label: string;
  hint: string;
  count: number;
  priceFrom: number | null;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        'flex w-full items-center justify-between gap-4 py-4 text-left transition-colors duration-[var(--dur-fast)]',
        selected && 'text-[var(--accent)]',
      )}
    >
      <span className="flex flex-col gap-1">
        <span className="text-[1rem]">{label}</span>
        <span className="text-[0.75rem] text-[var(--text-muted)]">{hint}</span>
      </span>

      <span className="flex shrink-0 items-center gap-3">
        <span className="flex flex-col items-end gap-0.5">
          <span className="tabular text-[0.875rem]">{count} вільно</span>
          {priceFrom ? (
            <span className="tabular text-[0.75rem] text-[var(--text-muted)]">
              від {formatPriceShort(priceFrom)}
            </span>
          ) : null}
        </span>
        <ChevronRight className="size-4 text-[var(--text-muted)]" aria-hidden />
      </span>
    </button>
  );
}
