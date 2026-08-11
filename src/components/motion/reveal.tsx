'use client';

import { motion } from 'motion/react';
import { useRef, type ReactNode } from 'react';

import { useReducedMotionSafe } from '@/lib/hooks/use-reduced-motion';
import { useReveal } from '@/lib/hooks/use-reveal';
import { cn } from '@/lib/utils/cn';

type RevealProps = {
  children: ReactNode;
  /** Затримка в секундах — для stagger усередині секції */
  delay?: number;
  /** `mask` — виїзд з-під маски (заголовки), `fade` — м'яка поява (блоки) */
  variant?: 'mask' | 'fade';
  className?: string;
};

/**
 * Поява при вході у видиму зону.
 *
 * Стан «показано» рахує `useReveal`, а не `whileInView`: спостерігач сам по
 * собі ненадійний при швидкому скролі, і тоді контент назавжди лишається
 * невидимим (див. коментар у хуку).
 */
export function Reveal({ children, delay = 0, variant = 'mask', className }: RevealProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotionSafe();
  const revealed = useReveal(ref);

  const shown = reduced || revealed;

  if (variant === 'fade') {
    return (
      <motion.div
        ref={ref as unknown as React.RefObject<HTMLDivElement>}
        className={className}
        initial={{ opacity: 0, y: 18 }}
        animate={shown ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
        transition={reduced ? { duration: 0 } : { duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <span ref={ref} className={cn('block overflow-hidden', className)}>
      <motion.span
        className="block"
        initial={{ y: '105%' }}
        animate={shown ? { y: '0%' } : { y: '105%' }}
        transition={reduced ? { duration: 0 } : { duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.span>
    </span>
  );
}

type StaggerProps = {
  children: ReactNode;
  className?: string;
  step?: number;
};

/** Обгортка для послідовної появи дочірніх `StaggerItem`. */
export function Stagger({ children, className, step = 0.07 }: StaggerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotionSafe();
  const revealed = useReveal(ref);

  const shown = reduced || revealed;

  return (
    <motion.div
      ref={ref}
      className={className}
      initial="hidden"
      animate={shown ? 'visible' : 'hidden'}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: reduced ? 0 : step } },
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotionSafe();

  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 22 },
        visible: {
          opacity: 1,
          y: 0,
          transition: reduced ? { duration: 0 } : { duration: 0.75, ease: [0.16, 1, 0.3, 1] },
        },
      }}
    >
      {children}
    </motion.div>
  );
}
