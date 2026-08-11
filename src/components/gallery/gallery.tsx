'use client';

import Image from 'next/image';
import { useMemo, useState } from 'react';

import { useAnalytics } from '@/components/analytics/analytics-provider';
import { Lightbox } from '@/components/gallery/lightbox';
import { cn } from '@/lib/utils/cn';
import type { MediaCategory, ProjectImageDto } from '@/types';

export const MEDIA_CATEGORY_LABEL: Record<MediaCategory, string> = {
  EXTERIOR: "Екстер'єр",
  TERRITORY: 'Територія',
  LOBBY: 'Лобі',
  APARTMENTS: 'Квартири',
  VIEWS: 'Види',
  EVENING: 'Вечір',
};

const CATEGORY_ORDER: MediaCategory[] = [
  'EXTERIOR',
  'TERRITORY',
  'LOBBY',
  'APARTMENTS',
  'VIEWS',
  'EVENING',
];

type GalleryProps = {
  images: ProjectImageDto[];
  projectName: string;
};

export function Gallery({ images, projectName }: GalleryProps) {
  const analytics = useAnalytics();
  const [category, setCategory] = useState<MediaCategory | 'ALL'>('ALL');
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const categories = useMemo(() => {
    const present = new Set(images.map((image) => image.category));
    return CATEGORY_ORDER.filter((item) => present.has(item));
  }, [images]);

  const visible = useMemo(
    () => (category === 'ALL' ? images : images.filter((image) => image.category === category)),
    [images, category],
  );

  const lightboxImages = visible.map((image) => ({
    id: image.id,
    url: image.url,
    alt: image.alt,
    caption: image.caption ?? MEDIA_CATEGORY_LABEL[image.category],
  }));

  const openAt = (index: number) => {
    setOpenIndex(index);
    analytics.track('gallery_open', { project: projectName, index });
  };

  return (
    <div className="flex flex-col gap-10">
      <div
        role="tablist"
        aria-label="Категорії галереї"
        className="no-scrollbar flex gap-2 overflow-x-auto"
      >
        {(['ALL', ...categories] as const).map((item) => {
          const isActive = item === category;
          const label = item === 'ALL' ? 'Усі' : MEDIA_CATEGORY_LABEL[item];
          const count =
            item === 'ALL'
              ? images.length
              : images.filter((image) => image.category === item).length;

          return (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setCategory(item)}
              className={cn(
                'inline-flex h-11 shrink-0 items-center gap-2 rounded-[var(--radius-full)] border px-5 text-[0.875rem] transition-colors duration-[var(--dur-fast)]',
                isActive
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]',
              )}
            >
              {label}
              <span className="tabular text-[0.75rem] opacity-70">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Асиметрична сітка: кожен третій кадр — вертикальний */}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((image, index) => (
          <li key={image.id} className={cn(index % 5 === 0 && 'lg:row-span-2')}>
            <button
              type="button"
              onClick={() => openAt(index)}
              className="group relative block h-full w-full overflow-hidden bg-[var(--color-gray-light)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              style={{ aspectRatio: index % 5 === 0 ? '4 / 5' : '3 / 2' }}
              aria-label={`Відкрити: ${image.alt}`}
            >
              <Image
                src={image.url}
                alt={image.alt}
                fill
                sizes="(min-width: 1024px) 32vw, (min-width: 640px) 48vw, 100vw"
                className="object-cover transition-transform duration-[1000ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
              />

              <span
                aria-hidden
                className="scrim-bottom absolute inset-0 opacity-0 transition-opacity duration-[var(--dur-base)] group-hover:opacity-100"
              />

              <span className="absolute inset-x-0 bottom-0 flex translate-y-2 flex-col gap-1 p-5 text-left opacity-0 transition-[opacity,transform] duration-[var(--dur-base)] ease-[var(--ease-out-expo)] group-hover:translate-y-0 group-hover:opacity-100">
                <span className="text-[0.6875rem] tracking-[0.14em] text-[var(--text-inverse-muted)] uppercase">
                  {MEDIA_CATEGORY_LABEL[image.category]}
                </span>
                <span className="text-[0.9375rem] text-[var(--text-inverse)]">{image.alt}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <Lightbox
        images={lightboxImages}
        index={openIndex}
        onClose={() => setOpenIndex(null)}
        onNavigate={setOpenIndex}
      />
    </div>
  );
}
