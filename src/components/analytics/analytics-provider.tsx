'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { createContext, Suspense, useContext, useEffect, useMemo, type ReactNode } from 'react';

import { createAnalytics, type AnalyticsService } from '@/lib/analytics';

const AnalyticsContext = createContext<AnalyticsService | null>(null);

function PageViewTracker({ analytics }: { analytics: AnalyticsService }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const query = searchParams.toString();
    analytics.pageView(query ? `${pathname}?${query}` : pathname);
  }, [analytics, pathname, searchParams]);

  return null;
}

export function AnalyticsProvider({ children }: { children: ReactNode }) {
  const analytics = useMemo(
    () =>
      createAnalytics(
        process.env.NEXT_PUBLIC_ANALYTICS_PROVIDER,
        process.env.NEXT_PUBLIC_ANALYTICS_ID,
      ),
    [],
  );

  // Делегований трекінг кліків по телефону — без обробників у кожному місці.
  useEffect(() => {
    const handler = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const node = target?.closest<HTMLElement>('[data-analytics="phone_click"]');
      if (node) analytics.track('phone_click', { href: node.getAttribute('href') ?? '' });
    };

    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, [analytics]);

  return (
    <AnalyticsContext.Provider value={analytics}>
      <Suspense fallback={null}>
        <PageViewTracker analytics={analytics} />
      </Suspense>
      {children}
    </AnalyticsContext.Provider>
  );
}

/** Хук доступу до аналітики. Поза провайдером повертає no-op, а не кидає помилку. */
export function useAnalytics(): AnalyticsService {
  const context = useContext(AnalyticsContext);
  const fallback = useMemo(() => createAnalytics(undefined), []);
  return context ?? fallback;
}
