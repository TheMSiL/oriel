'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { useCallback, useId, useMemo, useState } from 'react';

import { useAnalytics } from '@/components/analytics/analytics-provider';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { ButtonLink } from '@/components/ui/button';
import { useIsDesktop } from '@/lib/hooks/use-media-query';
import { cn } from '@/lib/utils/cn';
import { formatPriceShort, formatQuarter, plural } from '@/lib/utils/format';
import type { BuildingDto, BuildingStatus } from '@/types';

export const BUILDING_STATUS_LABEL: Record<BuildingStatus, string> = {
  FOUNDATION: 'Фундамент',
  FRAME: 'Монолітні роботи',
  FACADE: 'Фасадні роботи',
  FINISHING: 'Оздоблення',
  COMPLETED: 'Збудовано',
};

export type MasterplanFeatureDto = {
  kind: string;
  label: string;
  labelX: number;
  labelY: number;
};

type MasterplanProps = {
  projectSlug: string;
  projectName: string;
  image: string;
  viewBox: string;
  buildings: BuildingDto[];
  features: MasterplanFeatureDto[];
};

const FEATURE_ICON: Record<string, string> = {
  park: 'Парк',
  garden: 'Сад',
  playground: 'Дитячий майданчик',
  sport: 'Спорт',
  parking: 'Паркінг',
  commerce: 'Комерція',
  lobby: 'Лобі',
  water: 'Вода',
  plaza: 'Площа',
};

export function Masterplan({
  projectSlug,
  projectName,
  image,
  viewBox,
  buildings,
  features,
}: MasterplanProps) {
  const router = useRouter();
  const analytics = useAnalytics();
  const isDesktop = useIsDesktop();
  const titleId = useId();

  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  const [, , vbWidth = 1600, vbHeight = 1000] = useMemo(
    () => viewBox.split(/\s+/).map(Number),
    [viewBox],
  );

  const activeId = hovered ?? selected;
  const active = buildings.find((building) => building.id === activeId) ?? null;
  const sheetBuilding = buildings.find((building) => building.id === selected) ?? null;

  const open = useCallback(
    (building: BuildingDto) => {
      analytics.track('map_interaction', { source: 'masterplan', building: building.code });

      if (isDesktop) {
        router.push(`/projects/${projectSlug}/apartments?building=${building.code}`);
      } else {
        setSelected(building.id);
      }
    },
    [analytics, isDesktop, projectSlug, router],
  );

  return (
    <div className="flex flex-col gap-8">
      <div className="relative">
        {/* Горизонтальна прокрутка потрібна лише на вузьких екранах */}
        <div className="no-scrollbar overflow-x-auto lg:overflow-visible">
          <div
            className="relative min-w-[760px] lg:min-w-0"
            style={{ aspectRatio: `${vbWidth} / ${vbHeight}` }}
          >
            <Image
              src={image}
              alt={`Генплан комплексу ${projectName}`}
              fill
              sizes="(min-width: 1024px) 70vw, 760px"
              className="object-cover"
            />

            <svg
              viewBox={viewBox}
              className="absolute inset-0 h-full w-full"
              role="group"
              aria-labelledby={titleId}
            >
              {/* Один текстовий вузол: розбитий на кілька, він ламає гідратацію SVG */}
              <title id={titleId}>{`Інтерактивний генплан комплексу ${projectName}`}</title>

              <defs>
                <pattern
                  id="masterplan-hatch"
                  width="8"
                  height="8"
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(45)"
                >
                  <line
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="8"
                    stroke="#26251F"
                    strokeWidth="2"
                    opacity="0.18"
                  />
                </pattern>
              </defs>

              {buildings.map((building) => {
                const isActive = activeId === building.id;
                const soldOut = building.availableCount === 0;

                return (
                  <g
                    key={building.id}
                    role="link"
                    tabIndex={0}
                    aria-label={`${building.name}, ${BUILDING_STATUS_LABEL[building.status]}, ${
                      building.availableCount
                    } ${plural(building.availableCount, ['вільна квартира', 'вільні квартири', 'вільних квартир'])}`}
                    className="cursor-pointer outline-none"
                    onMouseEnter={() => setHovered(building.id)}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => setHovered(building.id)}
                    onBlur={() => setHovered(null)}
                    onClick={() => open(building)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        open(building);
                      }
                    }}
                  >
                    <polygon
                      points={building.shapePoints}
                      fillRule="evenodd"
                      className="transition-[fill-opacity,stroke-width] duration-[var(--dur-base)] ease-[var(--ease-out-expo)]"
                      fill={soldOut ? 'var(--status-sold)' : 'var(--accent)'}
                      fillOpacity={isActive ? 0.42 : 0.14}
                      stroke={soldOut ? 'var(--status-sold)' : 'var(--accent)'}
                      strokeWidth={isActive ? 4 : 2}
                    />

                    {soldOut ? (
                      <polygon
                        points={building.shapePoints}
                        fillRule="evenodd"
                        fill="url(#masterplan-hatch)"
                        pointerEvents="none"
                      />
                    ) : null}

                    <g pointerEvents="none">
                      <circle
                        cx={building.labelX}
                        cy={building.labelY}
                        r={isActive ? 30 : 26}
                        fill="var(--bg-elevated)"
                        stroke={soldOut ? 'var(--status-sold)' : 'var(--accent)'}
                        strokeWidth="2"
                        className="transition-[r] duration-[var(--dur-base)]"
                      />
                      <text
                        x={building.labelX}
                        y={building.labelY}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="22"
                        fontWeight="600"
                        fill="var(--text-primary)"
                      >
                        {building.code}
                      </text>
                    </g>
                  </g>
                );
              })}

              {features.map((feature) => (
                <text
                  key={`${feature.kind}-${feature.label}`}
                  x={feature.labelX}
                  y={feature.labelY}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="19"
                  letterSpacing="1.5"
                  fill="var(--text-primary)"
                  opacity="0.55"
                  pointerEvents="none"
                >
                  {feature.label}
                </text>
              ))}
            </svg>

            {/* Картка будинку — тільки desktop, керується hover або фокусом */}
            <AnimatePresence>
              {isDesktop && active ? (
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="glass pointer-events-none absolute z-10 w-[280px] -translate-x-1/2 rounded-[var(--radius-md)] p-5"
                  style={{
                    left: `${(active.labelX / vbWidth) * 100}%`,
                    top: `calc(${(active.labelY / vbHeight) * 100}% + 44px)`,
                  }}
                >
                  <BuildingSummary building={active} />
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>

        <p className="mt-3 text-[0.8125rem] text-[var(--text-muted)] lg:hidden">
          Прокрутіть схему вбік або оберіть будинок зі списку нижче
        </p>
      </div>

      {/* Легенда */}
      <div className="flex flex-wrap items-center gap-x-8 gap-y-3 border-y border-[var(--border-subtle)] py-4 text-[0.8125rem]">
        <span className="flex items-center gap-2">
          <span className="block size-3 rounded-[2px] bg-[var(--accent)] opacity-40" aria-hidden />Є
          вільні квартири
        </span>
        <span className="flex items-center gap-2">
          <span
            className="block size-3 rounded-[2px] bg-[var(--status-sold)] opacity-40"
            aria-hidden
          />
          Продано повністю
        </span>
        {features.slice(0, 4).map((feature) => (
          <span key={feature.label} className="text-[var(--text-muted)]">
            {FEATURE_ICON[feature.kind] ?? feature.label}
          </span>
        ))}
      </div>

      {/* Список будинків — основний спосіб вибору на mobile і дубль для клавіатури */}
      <ul className="grid gap-px overflow-hidden bg-[var(--border-subtle)] sm:grid-cols-2 lg:grid-cols-3">
        {buildings.map((building) => (
          <li key={building.id}>
            <button
              type="button"
              onClick={() => open(building)}
              onMouseEnter={() => setHovered(building.id)}
              onMouseLeave={() => setHovered(null)}
              className={cn(
                'flex w-full flex-col gap-4 bg-[var(--bg-base)] p-6 text-left transition-colors duration-[var(--dur-fast)]',
                'hover:bg-[var(--bg-elevated)]',
              )}
            >
              <BuildingSummary building={building} compact />
            </button>
          </li>
        ))}
      </ul>

      <BottomSheet
        open={Boolean(sheetBuilding) && !isDesktop}
        onClose={() => setSelected(null)}
        title={sheetBuilding ? sheetBuilding.name : ''}
        footer={
          sheetBuilding ? (
            <ButtonLink
              href={`/projects/${projectSlug}/apartments?building=${sheetBuilding.code}`}
              className="w-full"
              size="lg"
            >
              Обрати квартиру
            </ButtonLink>
          ) : null
        }
      >
        {sheetBuilding ? <BuildingSummary building={sheetBuilding} /> : null}
      </BottomSheet>
    </div>
  );
}

function BuildingSummary({
  building,
  compact = false,
}: {
  building: BuildingDto;
  compact?: boolean;
}) {
  return (
    <>
      <div className="flex items-baseline justify-between gap-4">
        <span className="font-display text-[1.0625rem] tracking-[0.1em]">{building.name}</span>
        <span
          className={cn(
            'text-[0.75rem] tracking-[0.04em] uppercase',
            building.availableCount === 0
              ? 'text-[var(--status-sold)]'
              : 'text-[var(--status-available)]',
          )}
        >
          {BUILDING_STATUS_LABEL[building.status]}
        </span>
      </div>

      <dl className="grid grid-cols-2 gap-x-5 gap-y-2.5 text-[0.8125rem]">
        <div className="flex justify-between gap-2">
          <dt className="text-[var(--text-muted)]">Поверхів</dt>
          <dd className="tabular">{building.floorsCount}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-[var(--text-muted)]">Секцій</dt>
          <dd className="tabular">{building.sectionsCount}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-[var(--text-muted)]">Здача</dt>
          <dd className="tabular">
            {formatQuarter(building.completionQuarter, building.completionYear)}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-[var(--text-muted)]">Вільно</dt>
          <dd className="tabular">{building.availableCount}</dd>
        </div>
      </dl>

      {building.priceFromMinor ? (
        <p className="flex items-baseline justify-between gap-3 border-t border-[var(--border-subtle)] pt-3 text-[0.8125rem]">
          <span className="text-[var(--text-muted)]">Ціна від</span>
          <span className="tabular text-[1rem]">{formatPriceShort(building.priceFromMinor)}</span>
        </p>
      ) : (
        <p className="border-t border-[var(--border-subtle)] pt-3 text-[0.8125rem] text-[var(--text-muted)]">
          Вільних квартир немає
        </p>
      )}

      {!compact && building.description ? (
        <p className="text-[0.8125rem] text-[var(--text-secondary)]">{building.description}</p>
      ) : null}

      {compact ? (
        <span className="mt-auto inline-flex items-center gap-1.5 text-[0.8125rem] text-[var(--accent)]">
          Обрати квартиру
          <ArrowUpRight className="size-3.5" aria-hidden />
        </span>
      ) : null}
    </>
  );
}
