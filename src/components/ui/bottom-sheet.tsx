'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { useFocusTrap } from '@/lib/hooks/use-focus-trap';
import { useLockBodyScroll } from '@/lib/hooks/use-lock-body-scroll';
import { useIsMounted } from '@/lib/hooks/use-media-query';
import { cn } from '@/lib/utils/cn';

type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
};

/** Мобільна шторка: свайп вниз або тап по підкладці закриває. */
export function BottomSheet({
  open,
  onClose,
  title,
  children,
  footer,
  className,
}: BottomSheetProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const mounted = useIsMounted();

  useLockBodyScroll(open);
  useFocusTrap(panelRef, open, onClose);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 flex items-end" style={{ zIndex: 'var(--z-drawer)' }}>
          <motion.div
            className="absolute inset-0 bg-[rgba(24,23,19,0.5)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            onClick={onClose}
            aria-hidden
          />

          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.4 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120 || info.velocity.y > 600) onClose();
            }}
            className={cn(
              'relative flex max-h-[88dvh] w-full flex-col rounded-t-[var(--radius-lg)] bg-[var(--bg-elevated)] shadow-[var(--shadow-lg)]',
              className,
            )}
          >
            <div className="flex flex-col items-center gap-3 px-5 pt-3">
              <span aria-hidden className="h-1 w-11 rounded-full bg-[var(--color-stone)]" />
              <h2 id={titleId} className="w-full text-[1.0625rem] font-medium">
                {title}
              </h2>
            </div>

            <div className="flex-1 overflow-y-auto px-5 pt-4 pb-6">{children}</div>

            {footer ? (
              <div className="border-t border-[var(--border-subtle)] px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                {footer}
              </div>
            ) : null}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
