'use client';

import { useCallback, useSyncExternalStore } from 'react';

const noopSubscribe = () => () => {};

/**
 * SSR-безпечний matchMedia через useSyncExternalStore —
 * без setState в ефекті й без зайвих каскадних рендерів.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      const mediaQuery = window.matchMedia(query);
      mediaQuery.addEventListener('change', onStoreChange);
      return () => mediaQuery.removeEventListener('change', onStoreChange);
    },
    [query],
  );

  const getSnapshot = useCallback(() => window.matchMedia(query).matches, [query]);

  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}

export function useIsDesktop(): boolean {
  return useMediaQuery('(min-width: 1024px)');
}

export function useIsTouch(): boolean {
  return useMediaQuery('(hover: none) and (pointer: coarse)');
}

/** true лише після монтування на клієнті — для порталів. */
export function useIsMounted(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

/** Позиція скролу перевищила поріг. */
export function useScrolledPast(threshold: number): boolean {
  const subscribe = useCallback((onStoreChange: () => void) => {
    window.addEventListener('scroll', onStoreChange, { passive: true });
    window.addEventListener('resize', onStoreChange);
    return () => {
      window.removeEventListener('scroll', onStoreChange);
      window.removeEventListener('resize', onStoreChange);
    };
  }, []);

  const getSnapshot = useCallback(() => window.scrollY > threshold, [threshold]);

  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
