'use client';

import Image from 'next/image';
import { motion } from 'motion/react';
import { useRef } from 'react';

import { useReducedMotionSafe } from '@/lib/hooks/use-reduced-motion';
import { useReveal } from '@/lib/hooks/use-reveal';
import { cn } from '@/lib/utils/cn';

type ImageRevealProps = {
  src: string;
  alt: string;
  className?: string;
  imageClassName?: string;
  sizes?: string;
  priority?: boolean;
  /** Постійний повільний зум (для fullscreen-сцен) */
  slowZoom?: boolean;
  /** Співвідношення сторін контейнера, напр. '16/9' */
  ratio?: string;
  quality?: number;
};

/**
 * Зображення, яке з'являється з-під маски знизу та одночасно
 * «сідає» з масштабу 1.08 у 1.
 *
 * Момент появи рахує `useReveal` — інакше при швидкому скролі кадр
 * лишався б назавжди обрізаним і виглядав як порожній сірий прямокутник.
 */
export function ImageReveal({
  src,
  alt,
  className,
  imageClassName,
  sizes = '100vw',
  priority = false,
  slowZoom = false,
  ratio,
  quality = 85,
}: ImageRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotionSafe();
  const revealed = useReveal(ref);

  const shown = reduced || revealed;

  return (
    <div
      ref={ref}
      className={cn('relative overflow-hidden bg-[var(--color-gray-light)]', className)}
      style={ratio ? { aspectRatio: ratio } : undefined}
    >
      <motion.div
        className="absolute inset-0"
        initial={{ clipPath: 'inset(100% 0% 0% 0%)', scale: 1.08 }}
        animate={
          shown
            ? { clipPath: 'inset(0% 0% 0% 0%)', scale: 1 }
            : { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.08 }
        }
        transition={reduced ? { duration: 0 } : { duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          quality={quality}
          className={cn('object-cover', slowZoom && 'slow-zoom', imageClassName)}
        />
      </motion.div>
    </div>
  );
}
