'use client';

import { useCallback, useId, useMemo } from 'react';

import { cn } from '@/lib/utils/cn';

type RangeSliderProps = {
  min: number;
  max: number;
  step?: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
  /** Викликається на відпускання — щоб не смикати URL на кожен піксель */
  onCommit?: (value: [number, number]) => void;
  label: string;
  formatValue?: (value: number) => string;
  className?: string;
};

/**
 * Двобічний повзунок на двох накладених нативних `<input type="range">`.
 * Керується з клавіатури, оголошується скрінрідером, не потребує бібліотек.
 */
export function RangeSlider({
  min,
  max,
  step = 1,
  value,
  onChange,
  onCommit,
  label,
  formatValue = (raw) => String(raw),
  className,
}: RangeSliderProps) {
  const id = useId();
  const [from, to] = value;

  const percent = useCallback(
    (raw: number) => (max === min ? 0 : ((raw - min) / (max - min)) * 100),
    [min, max],
  );

  const fromPercent = useMemo(() => percent(from), [percent, from]);
  const toPercent = useMemo(() => percent(to), [percent, to]);

  const handleFrom = (next: number) => {
    const clamped = Math.min(next, to - step);
    onChange([Math.max(min, clamped), to]);
  };

  const handleTo = (next: number) => {
    const clamped = Math.max(next, from + step);
    onChange([from, Math.min(max, clamped)]);
  };

  const commit = () => onCommit?.([from, to]);

  const thumbClass =
    'pointer-events-none absolute inset-x-0 top-1/2 h-11 w-full -translate-y-1/2 appearance-none bg-transparent ' +
    '[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 ' +
    '[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full ' +
    '[&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[var(--accent)] ' +
    '[&::-webkit-slider-thumb]:bg-[var(--bg-elevated)] [&::-webkit-slider-thumb]:shadow-[var(--shadow-sm)] ' +
    '[&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:duration-150 ' +
    'hover:[&::-webkit-slider-thumb]:scale-110 active:[&::-webkit-slider-thumb]:scale-95 ' +
    '[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 ' +
    '[&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 ' +
    '[&::-moz-range-thumb]:border-[var(--accent)] [&::-moz-range-thumb]:bg-[var(--bg-elevated)] ' +
    'focus-visible:[&::-webkit-slider-thumb]:outline-2 focus-visible:[&::-webkit-slider-thumb]:outline-offset-2 ' +
    'focus-visible:[&::-webkit-slider-thumb]:outline-[var(--accent)]';

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div className="flex items-baseline justify-between gap-4">
        <span className="eyebrow" id={`${id}-label`}>
          {label}
        </span>
        <span className="tabular text-[0.875rem] text-[var(--text-secondary)]">
          {formatValue(from)} — {formatValue(to)}
        </span>
      </div>

      <div className="relative h-11">
        <span
          aria-hidden
          className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-[var(--color-gray-light)]"
        />
        <span
          aria-hidden
          className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-[var(--accent)]"
          style={{ left: `${fromPercent}%`, right: `${100 - toPercent}%` }}
        />

        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={from}
          aria-labelledby={`${id}-label`}
          aria-label={`${label}: від`}
          aria-valuetext={formatValue(from)}
          onChange={(event) => handleFrom(Number(event.target.value))}
          onPointerUp={commit}
          onKeyUp={commit}
          onTouchEnd={commit}
          className={thumbClass}
        />

        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={to}
          aria-labelledby={`${id}-label`}
          aria-label={`${label}: до`}
          aria-valuetext={formatValue(to)}
          onChange={(event) => handleTo(Number(event.target.value))}
          onPointerUp={commit}
          onKeyUp={commit}
          onTouchEnd={commit}
          className={thumbClass}
        />
      </div>
    </div>
  );
}
