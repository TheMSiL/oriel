'use client';

import Image from 'next/image';
import { useState } from 'react';

import { FACADE, facadeFloorRect, facadeSectionRect } from '@/data/facade-geometry';
import { useSelectorNavigation } from '@/features/apartment-selector/use-selector-navigation';
import { cn } from '@/lib/utils/cn';
import { formatPriceShort, plural } from '@/lib/utils/format';
import type { BuildingDto, FloorSummaryDto, SectionDto } from '@/types';

type BuildingFacadeProps = {
  building: BuildingDto;
  sections: SectionDto[];
  /** Поверхи активної секції; порожньо, поки секцію не обрано */
  floors: FloorSummaryDto[];
  activeSectionCode: string | null;
  activeFloorNumber: number | null;
};

/** Колір смуги поверху за наявністю квартир. */
function floorTone(floor: FloorSummaryDto): { fill: string; label: string } {
  if (floor.availableCount > 0) return { fill: 'var(--status-available)', label: 'є вільні' };
  if (floor.reservedCount > 0) return { fill: 'var(--status-reserved)', label: 'заброньовані' };
  return { fill: 'var(--status-sold)', label: 'продано' };
}

export function BuildingFacade({
  building,
  sections,
  floors,
  activeSectionCode,
  activeFloorNumber,
}: BuildingFacadeProps) {
  const { go } = useSelectorNavigation();
  const [hoveredFloor, setHoveredFloor] = useState<number | null>(null);

  const activeSectionIndex = sections.findIndex((section) => section.code === activeSectionCode);
  const hovered = floors.find((floor) => floor.number === hoveredFloor) ?? null;

  return (
    <div className="relative overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
      <div className="relative" style={{ aspectRatio: `${FACADE.width} / ${FACADE.height}` }}>
        {building.facadeImage ? (
          <Image
            src={building.facadeImage}
            alt={`Фасад: ${building.name}`}
            fill
            sizes="(min-width: 1024px) 46vw, 100vw"
            className="object-cover"
          />
        ) : null}

        <svg
          viewBox={`0 0 ${FACADE.width} ${FACADE.height}`}
          className="absolute inset-0 h-full w-full"
          role="group"
          aria-label={`Фасад будинку ${building.name}: вибір секції та поверху`}
        >
          <defs>
            <pattern
              id="facade-sold-hatch"
              width="9"
              height="9"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <line x1="0" y1="0" x2="0" y2="9" stroke="#26251F" strokeWidth="2.5" opacity="0.22" />
            </pattern>
          </defs>

          {/* Рівень 1 — секції */}
          {sections.map((section, index) => {
            const rect = facadeSectionRect(index, sections.length);
            const isActive = section.code === activeSectionCode;

            return (
              <g
                key={section.id}
                role="button"
                tabIndex={0}
                aria-pressed={isActive}
                aria-label={`${section.name}: ${section.availableCount} ${plural(section.availableCount, ['вільна квартира', 'вільні квартири', 'вільних квартир'])}`}
                className="cursor-pointer outline-none"
                onClick={() => go({ section: section.code })}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    go({ section: section.code });
                  }
                }}
              >
                <rect
                  x={rect.x}
                  y={rect.y}
                  width={rect.width}
                  height={rect.height}
                  fill="var(--accent)"
                  fillOpacity={isActive ? 0 : 0.06}
                  stroke="var(--accent)"
                  strokeWidth={isActive ? 3 : 1.5}
                  strokeOpacity={isActive ? 0.9 : 0.35}
                  className="transition-[fill-opacity,stroke-width] duration-[var(--dur-base)]"
                />
                <text
                  x={rect.x + rect.width / 2}
                  y={FACADE.groundY + 34}
                  textAnchor="middle"
                  fontSize="24"
                  fill="var(--text-primary)"
                  opacity={isActive ? 0.95 : 0.55}
                >
                  {section.name}
                </text>
              </g>
            );
          })}

          {/* Рівень 2 — поверхи всередині активної секції */}
          {activeSectionIndex >= 0
            ? floors.map((floor) => {
                const rect = facadeFloorRect(floor.number, building.floorsCount, {
                  index: activeSectionIndex,
                  count: sections.length,
                });
                const tone = floorTone(floor);
                const isActive = floor.number === activeFloorNumber;
                const isHovered = floor.number === hoveredFloor;
                const soldOut = floor.availableCount === 0;

                return (
                  <g
                    key={floor.id}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isActive}
                    aria-label={`Поверх ${floor.number}: ${floor.availableCount} ${plural(floor.availableCount, ['вільна квартира', 'вільні квартири', 'вільних квартир'])}`}
                    className="cursor-pointer outline-none"
                    onMouseEnter={() => setHoveredFloor(floor.number)}
                    onMouseLeave={() => setHoveredFloor(null)}
                    onFocus={() => setHoveredFloor(floor.number)}
                    onBlur={() => setHoveredFloor(null)}
                    onClick={() => go({ floor: String(floor.number) })}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        go({ floor: String(floor.number) });
                      }
                    }}
                  >
                    <rect
                      x={rect.x}
                      y={rect.y}
                      width={rect.width}
                      height={rect.height}
                      fill={tone.fill}
                      fillOpacity={isActive ? 0.62 : isHovered ? 0.42 : 0.2}
                      stroke={tone.fill}
                      strokeWidth={isActive ? 3 : 1}
                      className="transition-[fill-opacity] duration-[var(--dur-fast)]"
                    />
                    {soldOut ? (
                      <rect
                        x={rect.x}
                        y={rect.y}
                        width={rect.width}
                        height={rect.height}
                        fill="url(#facade-sold-hatch)"
                        pointerEvents="none"
                      />
                    ) : null}

                    <text
                      x={rect.x + 12}
                      y={rect.y + rect.height / 2}
                      dominantBaseline="central"
                      fontSize="15"
                      fill="var(--text-primary)"
                      opacity="0.8"
                      pointerEvents="none"
                    >
                      {floor.number}
                    </text>
                  </g>
                );
              })
            : null}
        </svg>

        {/* Підказка при наведенні на поверх */}
        {hovered ? (
          <div
            className="glass pointer-events-none absolute right-4 bottom-4 flex min-w-[200px] flex-col gap-1.5 rounded-[var(--radius-md)] p-4"
            aria-hidden
          >
            <span className="font-display text-[1.0625rem]">{hovered.number} поверх</span>
            <span className="text-[0.8125rem] text-[var(--text-secondary)]">
              {hovered.availableCount} з {hovered.apartmentsCount} вільно
            </span>
            {hovered.priceFromMinor ? (
              <span className="tabular text-[0.875rem]">
                від {formatPriceShort(hovered.priceFromMinor)}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--border-subtle)] px-5 py-3 text-[0.75rem]">
        <LegendItem color="var(--status-available)" label="Є вільні квартири" />
        <LegendItem color="var(--status-reserved)" label="Лише заброньовані" />
        <LegendItem color="var(--status-sold)" label="Продано" />
      </div>
    </div>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-2 text-[var(--text-secondary)]">
      <span
        aria-hidden
        className={cn('block size-3 rounded-[2px]')}
        style={{ backgroundColor: color, opacity: 0.55 }}
      />
      {label}
    </span>
  );
}
