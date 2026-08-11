'use client';

import { motion } from 'motion/react';

import { useReducedMotionSafe } from '@/lib/hooks/use-reduced-motion';

/** Анімований індикатор скролу під Hero. */
export function ScrollIndicator({ label = 'Гортайте' }: { label?: string }) {
  const reduced = useReducedMotionSafe();

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        reduced ? { duration: 0 } : { delay: 1.4, duration: 0.8, ease: [0.16, 1, 0.3, 1] }
      }
      className="flex items-center gap-4 text-[var(--text-inverse)]"
    >
      <span className="eyebrow text-[var(--text-inverse-muted)]">{label}</span>
      <span
        aria-hidden
        className="scroll-hint-line relative block h-10 w-px overflow-hidden bg-[rgba(247,244,239,0.25)]"
      />
    </motion.div>
  );
}
