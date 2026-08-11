'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { useMemo, useState } from 'react';

import { APARTMENT_STATUS_COLOR, APARTMENT_STATUS_LABEL } from '@/components/ui/apartment-status';
import { cn } from '@/lib/utils/cn';
import { formatArea, formatPrice, formatRooms } from '@/lib/utils/format';
import type { FloorPlanDto } from '@/types';

type FloorApartmentsProps = {
  floor: FloorPlanDto;
};

/** Центроїд полігона — для позиціювання підказки. */
function centroid(points: string): { x: number; y: number } {
  const coords = points.split(' ').map((pair) => {
    const [x, y] = pair.split(',').map(Number);
    return { x: x ?? 0, y: y ?? 0 };
  });

  if (coords.length === 0) return { x: 0, y: 0 };

  const sum = coords.reduce((acc, point) => ({ x: acc.x + point.x, y: acc.y + point.y }), {
    x: 0,
    y: 0,
  });

  return { x: sum.x / coords.length, y: sum.y / coords.length };
}

export function FloorApartments({ floor }: FloorApartmentsProps) {
  const router = useRouter();
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const [, , width = 1200, height = 900] = useMemo(
    () => floor.planViewBox.split(/\s+/).map(Number),
    [floor.planViewBox],
  );

  const hovered = floor.apartments.find((apartment) => apartment.id === hoveredId) ?? null;
  const hoveredPoint = hovered?.shapePoints ? centroid(hovered.shapePoints) : null;

  return (
    <div className="flex flex-col gap-6">
      <div className="relative overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
        <div className="no-scrollbar overflow-x-auto lg:overflow-visible">
          <div
            className="relative min-w-[680px] lg:min-w-0"
            style={{ aspectRatio: `${width} / ${height}` }}
          >
            <Image
              src={floor.planImage}
              alt={`План ${floor.number} поверху`}
              fill
              sizes="(min-width: 1024px) 60vw, 680px"
              className="object-contain"
            />

            <svg
              viewBox={floor.planViewBox}
              className="absolute inset-0 h-full w-full"
              role="group"
              aria-label={`План ${floor.number} поверху: вибір квартири`}
            >
              <defs>
                <pattern
                  id="plan-sold-hatch"
                  width="10"
                  height="10"
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(45)"
                >
                  <line
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="10"
                    stroke="#26251F"
                    strokeWidth="2.5"
                    opacity="0.22"
                  />
                </pattern>
              </defs>

              {floor.apartments.map((apartment) => {
                if (!apartment.shapePoints) return null;

                const color = APARTMENT_STATUS_COLOR[apartment.status];
                const isHovered = apartment.id === hoveredId;
                const isSold = apartment.status === 'SOLD';

                return (
                  <g
                    key={apartment.id}
                    role="link"
                    tabIndex={0}
                    aria-label={`Квартира №${apartment.number}, ${formatRooms(apartment.rooms)}, ${formatArea(apartment.area)}, ${APARTMENT_STATUS_LABEL[apartment.status]}`}
                    className="cursor-pointer outline-none"
                    onMouseEnter={() => setHoveredId(apartment.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(apartment.id)}
                    onBlur={() => setHoveredId(null)}
                    onClick={() => router.push(`/apartments/${apartment.publicId}`)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        router.push(`/apartments/${apartment.publicId}`);
                      }
                    }}
                  >
                    <polygon
                      points={apartment.shapePoints}
                      fill={color}
                      fillOpacity={isHovered ? 0.48 : 0.16}
                      stroke={color}
                      strokeWidth={isHovered ? 5 : 2}
                      className="transition-[fill-opacity,stroke-width] duration-[var(--dur-fast)]"
                    />
                    {isSold ? (
                      <polygon
                        points={apartment.shapePoints}
                        fill="url(#plan-sold-hatch)"
                        pointerEvents="none"
                      />
                    ) : null}
                  </g>
                );
              })}
            </svg>

            <AnimatePresence>
              {hovered && hoveredPoint ? (
                <motion.div
                  key={hovered.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="glass pointer-events-none absolute z-10 w-[210px] -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-md)] p-4"
                  style={{
                    left: `${(hoveredPoint.x / width) * 100}%`,
                    top: `${(hoveredPoint.y / height) * 100}%`,
                  }}
                >
                  <p className="flex items-baseline justify-between gap-2 text-[0.9375rem] font-medium">
                    № {hovered.number}
                    <span
                      className="text-[0.6875rem] tracking-[0.04em] uppercase"
                      style={{ color: APARTMENT_STATUS_COLOR[hovered.status] }}
                    >
                      {APARTMENT_STATUS_LABEL[hovered.status]}
                    </span>
                  </p>
                  <p className="mt-1 text-[0.8125rem] text-[var(--text-secondary)]">
                    {formatRooms(hovered.rooms)} · {formatArea(hovered.area)}
                  </p>
                  <p className="tabular mt-2 text-[0.9375rem]">{formatPrice(hovered.priceMinor)}</p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Дубль списком: працює без hover, на touch і з клавіатури */}
      <ul className="grid gap-px overflow-hidden bg-[var(--border-subtle)] sm:grid-cols-2 lg:grid-cols-3">
        {floor.apartments.map((apartment) => (
          <li key={apartment.id}>
            <Link
              href={`/apartments/${apartment.publicId}`}
              onMouseEnter={() => setHoveredId(apartment.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={cn(
                'group flex h-full flex-col gap-3 bg-[var(--bg-base)] p-5 transition-colors duration-[var(--dur-fast)]',
                'hover:bg-[var(--bg-elevated)]',
              )}
            >
              <span className="flex items-baseline justify-between gap-3">
                <span className="text-[0.9375rem] font-medium">№ {apartment.number}</span>
                <span
                  className="text-[0.6875rem] tracking-[0.04em] uppercase"
                  style={{ color: APARTMENT_STATUS_COLOR[apartment.status] }}
                >
                  {APARTMENT_STATUS_LABEL[apartment.status]}
                </span>
              </span>

              <span className="text-[0.8125rem] text-[var(--text-secondary)]">
                {formatRooms(apartment.rooms)} · {formatArea(apartment.area)}
              </span>

              <span className="mt-auto flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3">
                <span className="tabular text-[0.9375rem]">
                  {formatPrice(apartment.priceMinor)}
                </span>
                <ArrowUpRight
                  aria-hidden
                  className="size-4 text-[var(--accent)] transition-transform duration-[var(--dur-base)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
