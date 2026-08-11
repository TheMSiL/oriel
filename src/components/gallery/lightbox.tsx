'use client';

import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

import { useFocusTrap } from '@/lib/hooks/use-focus-trap';
import { useLockBodyScroll } from '@/lib/hooks/use-lock-body-scroll';
import { useIsMounted } from '@/lib/hooks/use-media-query';
import { cn } from '@/lib/utils/cn';

export type LightboxImage = {
  id: string;
  url: string;
  alt: string;
  caption?: string | null;
};

type LightboxProps = {
  images: LightboxImage[];
  index: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
};

export function Lightbox({ images, index, onClose, onNavigate }: LightboxProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const mounted = useIsMounted();
  const isOpen = index !== null;

  useLockBodyScroll(isOpen);
  useFocusTrap(panelRef, isOpen, onClose);

  const go = useCallback(
    (delta: number) => {
      if (index === null || images.length === 0) return;
      onNavigate((index + delta + images.length) % images.length);
    },
    [index, images.length, onNavigate],
  );

  useEffect(() => {
    if (!isOpen) return;

    const handler = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') go(1);
      if (event.key === 'ArrowLeft') go(-1);
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, go]);

  if (!mounted) return null;

  const current = index === null ? null : images[index];
  // Наступне зображення підвантажується заздалегідь
  const next = index === null ? null : images[(index + 1) % images.length];

  return createPortal(
    <AnimatePresence>
      {isOpen && current ? (
        <motion.div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Перегляд зображення ${index + 1} з ${images.length}`}
          tabIndex={-1}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          className="fixed inset-0 flex flex-col bg-[rgba(20,19,15,0.96)]"
          style={{ zIndex: 'var(--z-lightbox)' }}
        >
          <header className="flex items-center justify-between gap-4 px-4 py-4 sm:px-8">
            <span className="tabular text-[0.875rem] text-[var(--text-inverse-muted)]">
              {index + 1} / {images.length}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрити перегляд"
              className="inline-flex size-11 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-inverse)] transition-opacity hover:opacity-70"
            >
              <X className="size-6" aria-hidden />
            </button>
          </header>

          <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 sm:px-16">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Попереднє зображення"
              className="absolute left-2 z-10 inline-flex size-12 items-center justify-center rounded-full text-[var(--text-inverse)] transition-colors hover:bg-[rgba(252,251,248,0.12)] sm:left-4"
            >
              <ChevronLeft className="size-6" aria-hidden />
            </button>

            <AnimatePresence mode="wait">
              <motion.figure
                key={current.id}
                initial={{ opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.18}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -80) go(1);
                  if (info.offset.x > 80) go(-1);
                }}
                className="relative flex h-full w-full max-w-[1400px] flex-col items-center justify-center gap-4"
              >
                <div className="relative h-[calc(100%-3rem)] w-full">
                  <Image
                    src={current.url}
                    alt={current.alt}
                    fill
                    sizes="100vw"
                    quality={90}
                    priority
                    className="object-contain"
                  />
                </div>

                {current.caption ? (
                  <figcaption className="max-w-[60ch] text-center text-[0.875rem] text-[var(--text-inverse-muted)]">
                    {current.caption}
                  </figcaption>
                ) : null}
              </motion.figure>
            </AnimatePresence>

            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Наступне зображення"
              className="absolute right-2 z-10 inline-flex size-12 items-center justify-center rounded-full text-[var(--text-inverse)] transition-colors hover:bg-[rgba(252,251,248,0.12)] sm:right-4"
            >
              <ChevronRight className="size-6" aria-hidden />
            </button>

            {/* Прелоад наступного кадру */}
            {next && next.id !== current.id ? (
              <span className="pointer-events-none absolute size-px overflow-hidden opacity-0">
                <Image src={next.url} alt="" width={64} height={64} aria-hidden />
              </span>
            ) : null}
          </div>

          <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-4 sm:px-8">
            {images.map((image, itemIndex) => (
              <button
                key={image.id}
                type="button"
                onClick={() => onNavigate(itemIndex)}
                aria-label={`Показати зображення ${itemIndex + 1}`}
                aria-current={itemIndex === index}
                className={cn(
                  'relative h-16 w-24 shrink-0 overflow-hidden transition-opacity duration-[var(--dur-fast)]',
                  itemIndex === index ? 'opacity-100' : 'opacity-45 hover:opacity-80',
                )}
              >
                <Image src={image.url} alt="" fill sizes="96px" className="object-cover" />
                {itemIndex === index ? (
                  <span
                    aria-hidden
                    className="absolute inset-0 border-2 border-[var(--accent-contrast)]"
                  />
                ) : null}
              </button>
            ))}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
