import Image from 'next/image';
import Link from 'next/link';

import { APARTMENT_STATUS_COLOR } from '@/components/ui/apartment-status';
import { cn } from '@/lib/utils/cn';
import type { ApartmentOnFloorDto } from '@/types';

type FloorPositionProps = {
  planImage: string;
  viewBox: string;
  apartments: ApartmentOnFloorDto[];
  /** publicId квартири, яку треба підсвітити */
  activePublicId?: string;
  /** Робить сусідні квартири клікабельними */
  interactive?: boolean;
  className?: string;
};

/**
 * План поверху з підсвіткою квартири.
 * Статуси розрізняються і кольором, і штрихуванням — інформація
 * не спирається виключно на колір.
 */
export function FloorPosition({
  planImage,
  viewBox,
  apartments,
  activePublicId,
  interactive = false,
  className,
}: FloorPositionProps) {
  const [, , width = 1200, height = 900] = viewBox.split(/\s+/).map(Number);

  return (
    <div
      className={cn('relative overflow-hidden bg-[var(--bg-elevated)]', className)}
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <Image
        src={planImage}
        alt="План поверху"
        fill
        sizes="(min-width: 1024px) 45vw, 100vw"
        className="object-contain"
      />

      <svg viewBox={viewBox} className="absolute inset-0 h-full w-full" aria-hidden={!interactive}>
        <defs>
          <pattern
            id="floor-sold-hatch"
            width="10"
            height="10"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line x1="0" y1="0" x2="0" y2="10" stroke="#26251F" strokeWidth="2.5" opacity="0.2" />
          </pattern>
        </defs>

        {apartments.map((apartment) => {
          if (!apartment.shapePoints) return null;

          const isActive = apartment.publicId === activePublicId;
          const color = APARTMENT_STATUS_COLOR[apartment.status];

          const shape = (
            <>
              <polygon
                points={apartment.shapePoints}
                fill={color}
                fillOpacity={isActive ? 0.5 : 0.14}
                stroke={color}
                strokeWidth={isActive ? 6 : 2}
                className="transition-[fill-opacity,stroke-width] duration-[var(--dur-base)]"
              />
              {apartment.status === 'SOLD' ? (
                <polygon
                  points={apartment.shapePoints}
                  fill="url(#floor-sold-hatch)"
                  pointerEvents="none"
                />
              ) : null}
            </>
          );

          if (!interactive || isActive) {
            return <g key={apartment.id}>{shape}</g>;
          }

          return (
            <Link
              key={apartment.id}
              href={`/apartments/${apartment.publicId}`}
              aria-label={`Квартира №${apartment.number}, ${apartment.rooms === 0 ? 'студія' : `${apartment.rooms} кімнати`}, ${apartment.area} м²`}
              className="cursor-pointer outline-none focus-visible:[&>polygon]:stroke-[6]"
            >
              {shape}
            </Link>
          );
        })}
      </svg>
    </div>
  );
}
