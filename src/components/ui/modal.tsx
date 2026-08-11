'use client';

import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { useFocusTrap } from '@/lib/hooks/use-focus-trap';
import { useLockBodyScroll } from '@/lib/hooks/use-lock-body-scroll';
import { useIsMounted } from '@/lib/hooks/use-media-query';
import { cn } from '@/lib/utils/cn';

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Приховати візуальний заголовок, лишивши його для скрінрідерів */
  hideTitle?: boolean;
  className?: string;
};

const SIZES = {
  sm: 'max-w-[420px]',
  md: 'max-w-[560px]',
  lg: 'max-w-[760px]',
  xl: 'max-w-[1080px]',
} as const;

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  size = 'md',
  hideTitle = false,
  className,
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const mounted = useIsMounted();

  useLockBodyScroll(open);
  useFocusTrap(panelRef, open, onClose);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <div
          className="fixed inset-0 flex items-end justify-center sm:items-center"
          style={{ zIndex: 'var(--z-modal)' }}
        >
          <motion.div
            className="absolute inset-0 bg-[rgba(24,23,19,0.5)] backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            onClick={onClose}
            aria-hidden
          />

          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descriptionId : undefined}
            tabIndex={-1}
            initial={{ opacity: 0, y: 24, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.99 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              'relative m-0 flex max-h-[92dvh] w-full flex-col overflow-hidden bg-[var(--bg-elevated)]',
              'shadow-[var(--shadow-lg)] sm:m-6 sm:rounded-[var(--radius-md)]',
              SIZES[size],
              className,
            )}
          >
            <header className="flex items-start justify-between gap-6 px-6 pt-6 sm:px-8 sm:pt-8">
              <div className="flex flex-col gap-2">
                <h2 id={titleId} className={cn('type-h3', hideTitle && 'sr-only')}>
                  {title}
                </h2>
                {description ? (
                  <p id={descriptionId} className="text-[0.9375rem] text-[var(--text-secondary)]">
                    {description}
                  </p>
                ) : null}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Закрити"
                className="-mt-2 -mr-2 inline-flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
              >
                <X className="size-5" aria-hidden />
              </button>
            </header>

            <div className="overflow-y-auto px-6 pt-6 pb-6 sm:px-8 sm:pb-8">{children}</div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
