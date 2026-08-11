'use client';

import { AnimatePresence, motion } from 'motion/react';
import { Scale, X } from 'lucide-react';

import { ButtonLink } from '@/components/ui/button';
import { COMPARE_LIMIT, useCompareStore } from '@/features/apartment-comparison/store';
import { useIsMounted } from '@/lib/hooks/use-media-query';
import { plural } from '@/lib/utils/format';

/**
 * Плаваюча смуга порівняння. Показується лише коли є що порівнювати
 * і не з'являється до гідратації, щоб не смикати макет.
 */
export function CompareBar() {
  const mounted = useIsMounted();
  const publicIds = useCompareStore((state) => state.publicIds);
  const clear = useCompareStore((state) => state.clear);

  const visible = mounted && publicIds.length > 0;

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 60, opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-x-0 bottom-0 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
          style={{ zIndex: 'var(--z-toast)' }}
          role="region"
          aria-label="Список порівняння"
        >
          <div className="glass mx-auto flex max-w-[640px] items-center gap-4 rounded-[var(--radius-lg)] p-3 pl-5">
            <Scale className="size-5 shrink-0 text-[var(--accent)]" aria-hidden />

            <p className="flex-1 text-[0.875rem]">
              <span className="tabular font-medium">{publicIds.length}</span>{' '}
              {plural(publicIds.length, ['квартира', 'квартири', 'квартир'])} у порівнянні
              <span className="ml-1 text-[var(--text-muted)]">з {COMPARE_LIMIT}</span>
            </p>

            <ButtonLink href="/apartments/compare" size="sm">
              Порівняти
            </ButtonLink>

            <button
              type="button"
              onClick={clear}
              aria-label="Очистити порівняння"
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
