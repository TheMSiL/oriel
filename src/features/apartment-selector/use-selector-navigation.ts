'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';

export type SelectorStep = 'building' | 'section' | 'floor';

/**
 * Вибір квартири керується виключно URL: `?building=B1&section=S1&floor=9`.
 *
 * Це дає безкоштовно те, чого не дає клієнтський стан: посилання на конкретний
 * поверх можна переслати, кнопка «назад» повертає на крок вище, а сторінка
 * лишається серверною.
 */
export function useSelectorNavigation() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const buildHref = useCallback(
    (patch: Partial<Record<SelectorStep, string | null>>) => {
      const next = new URLSearchParams(searchParams.toString());

      for (const [key, value] of Object.entries(patch)) {
        if (value === null) next.delete(key);
        else next.set(key, value);
      }

      // Зміна рівня скидає нижчі — інакше можна опинитися на поверсі,
      // якого в новій секції не існує
      if (patch.building !== undefined) {
        next.delete('section');
        next.delete('floor');
      }
      if (patch.section !== undefined) next.delete('floor');

      next.delete('page');

      const query = next.toString();
      return query ? `${pathname}?${query}` : pathname;
    },
    [pathname, searchParams],
  );

  const go = useCallback(
    (patch: Partial<Record<SelectorStep, string | null>>) => {
      router.replace(buildHref(patch), { scroll: false });
    },
    [buildHref, router],
  );

  return { buildHref, go };
}
