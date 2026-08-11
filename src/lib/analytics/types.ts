/** Повний перелік подій продукту. Довільні рядки заборонені. */
export const ANALYTICS_EVENTS = [
  'page_view',
  'project_view',
  'apartment_search',
  'filter_changed',
  'apartment_view',
  'apartment_compare',
  'apartment_pdf_download',
  'viewing_request',
  'callback_request',
  'payment_plan_calculated',
  'mortgage_calculated',
  'commercial_view',
  'phone_click',
  'map_interaction',
  'gallery_open',
  'construction_view',
  'lead_submit',
] as const;

export type AnalyticsEvent = (typeof ANALYTICS_EVENTS)[number];

export type AnalyticsPayload = Record<string, string | number | boolean | null | undefined>;

export interface AnalyticsService {
  track(event: AnalyticsEvent, payload?: AnalyticsPayload): void;
  pageView(url: string): void;
}
