'use client';

import { animate } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

import { useReducedMotionSafe } from '@/lib/hooks/use-reduced-motion';
import { useReveal } from '@/lib/hooks/use-reveal';
import { formatNumber } from '@/lib/utils/format';

type CountUpProps = {
  value: number;
  /** Кількість знаків після коми */
  decimals?: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
  className?: string;
};

/**
 * Анімований лічильник. При `prefers-reduced-motion` одразу показує кінцеве
 * значення — число ніколи не залишається недосяжним для користувача.
 */
export function CountUp({
  value,
  decimals = 0,
  suffix = '',
  prefix = '',
  duration = 1.6,
  className,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const revealed = useReveal(ref, { offset: 100 });
  const reduced = useReducedMotionSafe();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (reduced || !revealed) return;

    const controls = animate(0, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setProgress(latest),
    });

    return () => controls.stop();
  }, [revealed, value, duration, reduced]);

  const shown = reduced ? value : progress;
  const formatted = decimals > 0 ? shown.toFixed(decimals).replace('.', ',') : formatNumber(shown);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
