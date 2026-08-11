'use client';

import Image from 'next/image';
import { motion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';

import { useReducedMotionSafe } from '@/lib/hooks/use-reduced-motion';
import { cn } from '@/lib/utils/cn';

type HeroMediaProps = {
  src: string;
  alt: string;
  className?: string;
};

/**
 * Hero-медіа: повільний зум + легкий паралакс при скролі.
 *
 * Діапазони трансформацій «схлопуються» при `prefers-reduced-motion`,
 * але сама розмітка не змінюється — інакше зламалася б гідратація.
 * Повільний зум вимикається на рівні CSS (див. globals.css).
 */
export function HeroMedia({ src, alt, className }: HeroMediaProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotionSafe();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], ['0%', reduced ? '0%' : '14%']);
  const scale = useTransform(scrollYProgress, [0, 1], [1, reduced ? 1 : 1.08]);
  const opacity = useTransform(scrollYProgress, [0, 0.85], [1, reduced ? 1 : 0.55]);

  return (
    <div ref={ref} className={cn('absolute inset-0 overflow-hidden', className)}>
      <motion.div className="absolute inset-0" style={{ y, scale, opacity }}>
        <Image
          src={src}
          alt={alt}
          fill
          priority
          quality={90}
          sizes="100vw"
          className="slow-zoom object-cover"
        />
      </motion.div>

      <div className="scrim-full absolute inset-0" aria-hidden />
    </div>
  );
}
