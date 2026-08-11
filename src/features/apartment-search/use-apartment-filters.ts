'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

import { useAnalytics } from '@/components/analytics/analytics-provider';
import {
  parseApartmentSearchParams,
  serializeApartmentSearchParams,
  type ApartmentSearchParams,
} from '@/lib/search/apartment-params';

/**
 * Стан фільтрів живе в URL. Хук тримає локальну «чернетку» для миттєвого
 * відгуку повзунків і пише в адресний рядок із затримкою, щоб не смикати
 * сервер на кожен піксель.
 *
 * Важливо: наступний стан обчислюється до виклику `setDraft`, а не всередині
 * updater-функції. React виконує updater під час рендеру, тож навігація звідти
 * означала б оновлення роутера в процесі рендеру іншого компонента.
 */
export function useApartmentFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const analytics = useAnalytics();

  const currentQuery = searchParams.toString();
  const [draft, setDraft] = useState<ApartmentSearchParams>(() =>
    parseApartmentSearchParams(Object.fromEntries(searchParams.entries())),
  );
  const [syncedQuery, setSyncedQuery] = useState(currentQuery);
  const timer = useRef<number | null>(null);

  // Зовнішня зміна URL (кнопка «назад», перехід за посиланням) перемагає чернетку.
  // Коригування стану під час рендеру — дозволений патерн, побічних ефектів тут немає.
  if (currentQuery !== syncedQuery) {
    setSyncedQuery(currentQuery);
    setDraft(parseApartmentSearchParams(Object.fromEntries(searchParams.entries())));
  }

  const push = useCallback(
    (next: ApartmentSearchParams) => {
      const query = serializeApartmentSearchParams({ ...next, page: 1 });
      setSyncedQuery(query);
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
      analytics.track('filter_changed', { query });
    },
    [analytics, pathname, router],
  );

  const commit = useCallback(
    (next: ApartmentSearchParams, immediate: boolean) => {
      if (timer.current) window.clearTimeout(timer.current);

      if (immediate) push(next);
      else timer.current = window.setTimeout(() => push(next), 350);
    },
    [push],
  );

  const apply = useCallback(
    (patch: Partial<ApartmentSearchParams>, options?: { immediate?: boolean }) => {
      const next = { ...draft, ...patch, page: 1 };
      setDraft(next);
      commit(next, options?.immediate ?? false);
    },
    [draft, commit],
  );

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const reset = useCallback(() => {
    if (timer.current) window.clearTimeout(timer.current);
    setSyncedQuery('');
    setDraft(parseApartmentSearchParams({}));
    router.replace(pathname, { scroll: false });
    analytics.track('filter_changed', { query: '' });
  }, [analytics, pathname, router]);

  const toggleList = useCallback(
    (key: 'project' | 'building' | 'status' | 'view', value: string) => {
      const list = draft[key] as string[];
      const nextList = list.includes(value)
        ? list.filter((item) => item !== value)
        : [...list, value];

      const next = { ...draft, [key]: nextList, page: 1 } as ApartmentSearchParams;
      setDraft(next);
      commit(next, true);
    },
    [draft, commit],
  );

  const toggleRoom = useCallback(
    (value: number) => {
      const nextRooms = draft.rooms.includes(value)
        ? draft.rooms.filter((item) => item !== value)
        : [...draft.rooms, value].sort((a, b) => a - b);

      const next = { ...draft, rooms: nextRooms, page: 1 };
      setDraft(next);
      commit(next, true);
    },
    [draft, commit],
  );

  return { draft, apply, reset, toggleList, toggleRoom };
}
