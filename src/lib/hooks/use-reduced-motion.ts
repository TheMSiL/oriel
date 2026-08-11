'use client';

import { useReducedMotion } from 'motion/react';

import { useIsMounted } from '@/lib/hooks/use-media-query';

/**
 * `prefers-reduced-motion`, безпечний для гідратації.
 *
 * На сервері медіазапит недоступний, тому перший рендер на клієнті
 * зобов'язаний збігтися з серверним — інакше React відкидає розмітку
 * (hydration mismatch). Прапорець вмикається лише після монтування,
 * і компонент перемальовується у статичний варіант уже після гідратації.
 */
export function useReducedMotionSafe(): boolean {
  const mounted = useIsMounted();
  const prefersReduced = useReducedMotion();

  return mounted && Boolean(prefersReduced);
}
