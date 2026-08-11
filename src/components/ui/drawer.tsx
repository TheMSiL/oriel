'use client';

import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { useFocusTrap } from '@/lib/hooks/use-focus-trap';
import { useLockBodyScroll } from '@/lib/hooks/use-lock-body-scroll';
import { useIsMounted } from '@/lib/hooks/use-media-query';
import { cn } from '@/lib/utils/cn';

type DrawerProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  side?: 'left' | 'right';
  footer?: ReactNode;
  className?: string;
};

export function Drawer({
  open,
  onClose,
  title,
  children,
  side = 'right',
  footer,
  className,
}: DrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const mounted = useIsMounted();

  useLockBodyScroll(open);
  useFocusTrap(panelRef, open, onClose);

  if (!mounted) return null;

  const offscreen = side === 'right' ? '100%' : '-100%';

  return createPortal(
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0" style={{ zIndex: 'var(--z-drawer)' }}>
          <motion.div
            className="absolute inset-0 bg-[rgba(24,23,19,0.5)] backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            onClick={onClose}
            aria-hidden
          />

          <motion.aside
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            initial={{ x: offscreen }}
            animate={{ x: 0 }}
            exit={{ x: offscreen }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              'absolute inset-y-0 flex w-full max-w-[440px] flex-col bg-[var(--bg-base)] shadow-[var(--shadow-lg)]',
              side === 'right' ? 'right-0' : 'left-0',
              className,
            )}
          >
            <header className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] px-6 py-5">
              <h2 id={titleId} className="text-[1.125rem] font-medium">
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрити"
                className="-mr-2 inline-flex size-11 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
              >
                <X className="size-5" aria-hidden />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>

            {footer ? (
              <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-6 py-4">
                {footer}
              </footer>
            ) : null}
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
