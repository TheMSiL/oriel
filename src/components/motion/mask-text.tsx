'use client';

import { motion } from 'motion/react';

import { useReducedMotionSafe } from '@/lib/hooks/use-reduced-motion';
import { cn } from '@/lib/utils/cn';

type MaskTextProps = {
  /** Рядки заголовка. Кожен виїжджає з-під власної маски. */
  lines: string[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  /** Затримка між рядками */
  step?: number;
};

/**
 * Класичний mask reveal для великих заголовків:
 * рядок піднімається з-під невидимої лінійки.
 */
export function MaskText({
  lines,
  className,
  lineClassName,
  delay = 0,
  step = 0.09,
}: MaskTextProps) {
  const reduced = useReducedMotionSafe();

  if (reduced) {
    return (
      <span className={className}>
        {lines.map((line) => (
          <span key={line} className={cn('block', lineClassName)}>
            {line}
          </span>
        ))}
      </span>
    );
  }

  return (
    <span className={className}>
      {lines.map((line, index) => (
        <span key={line} className="block overflow-hidden">
          <motion.span
            className={cn('block', lineClassName)}
            initial={{ y: '108%' }}
            animate={{ y: '0%' }}
            transition={{
              duration: 1.05,
              delay: delay + index * step,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
