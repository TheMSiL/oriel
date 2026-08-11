import type { AnalyticsEvent, AnalyticsPayload, AnalyticsService } from '@/lib/analytics/types';

export type { AnalyticsEvent, AnalyticsPayload, AnalyticsService } from '@/lib/analytics/types';

type GtagWindow = Window & {
  gtag?: (command: 'event' | 'config', target: string, params?: Record<string, unknown>) => void;
  plausible?: (event: string, options?: { props?: Record<string, unknown> }) => void;
};

class NoopAnalytics implements AnalyticsService {
  track(): void {}
  pageView(): void {}
}

class ConsoleAnalytics implements AnalyticsService {
  track(event: AnalyticsEvent, payload?: AnalyticsPayload): void {
    if (typeof console === 'undefined') return;
    console.info(`[analytics] ${event}`, payload ?? {});
  }

  pageView(url: string): void {
    this.track('page_view', { url });
  }
}

class Ga4Analytics implements AnalyticsService {
  constructor(private readonly measurementId: string) {}

  track(event: AnalyticsEvent, payload?: AnalyticsPayload): void {
    const target = window as GtagWindow;
    target.gtag?.('event', event, payload ?? {});
  }

  pageView(url: string): void {
    const target = window as GtagWindow;
    target.gtag?.('config', this.measurementId, { page_path: url });
  }
}

class PlausibleAnalytics implements AnalyticsService {
  track(event: AnalyticsEvent, payload?: AnalyticsPayload): void {
    const target = window as GtagWindow;
    target.plausible?.(event, payload ? { props: payload } : undefined);
  }

  pageView(url: string): void {
    this.track('page_view', { url });
  }
}

/**
 * Фабрика провайдера. UI ніколи не імпортує GA4/Plausible напряму —
 * лише інтерфейс `AnalyticsService`.
 */
export function createAnalytics(provider?: string, id?: string): AnalyticsService {
  if (typeof window === 'undefined') return new NoopAnalytics();

  switch (provider) {
    case 'ga4':
      return id ? new Ga4Analytics(id) : new NoopAnalytics();
    case 'plausible':
      return new PlausibleAnalytics();
    case 'console':
      return new ConsoleAnalytics();
    default:
      return new NoopAnalytics();
  }
}
