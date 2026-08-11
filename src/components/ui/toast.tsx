'use client';

import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Info, TriangleAlert, X } from 'lucide-react';
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

type ToastTone = 'success' | 'error' | 'info';

type Toast = {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
};

type ToastContextValue = {
  push: (toast: Omit<Toast, 'id'>) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const ICONS: Record<ToastTone, typeof Info> = {
  success: CheckCircle2,
  error: TriangleAlert,
  info: Info,
};

const TONES: Record<ToastTone, string> = {
  success: 'text-[var(--accent)]',
  error: 'text-[var(--danger)]',
  info: 'text-[var(--text-secondary)]',
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const remove = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const push = useCallback(
    (toast: Omit<Toast, 'id'>) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((current) => [...current, { ...toast, id }]);
      window.setTimeout(() => remove(id), 6000);
    },
    [remove],
  );

  const value = useMemo(() => ({ push }), [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed right-0 bottom-0 flex w-full max-w-[420px] flex-col gap-3 p-4 sm:p-6"
        style={{ zIndex: 'var(--z-toast)' }}
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const Icon = ICONS[toast.tone];

            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, y: 16, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 24 }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                className="glass pointer-events-auto flex items-start gap-3 rounded-[var(--radius-md)] p-4"
              >
                <Icon className={cn('mt-0.5 size-5 shrink-0', TONES[toast.tone])} aria-hidden />

                <div className="flex flex-1 flex-col gap-1">
                  <p className="text-[0.9375rem] font-medium">{toast.title}</p>
                  {toast.description ? (
                    <p className="text-[0.875rem] text-[var(--text-secondary)]">
                      {toast.description}
                    </p>
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={() => remove(toast.id)}
                  aria-label="Закрити сповіщення"
                  className="-mt-1 -mr-1 inline-flex size-8 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error('useToast має використовуватись усередині <ToastProvider>');
  }

  return context;
}
