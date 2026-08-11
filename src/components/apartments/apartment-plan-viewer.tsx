'use client';

import Image from 'next/image';
import { Maximize2 } from 'lucide-react';
import { useState } from 'react';

import { Modal } from '@/components/ui/modal';
import { cn } from '@/lib/utils/cn';

export type PlanTab = {
  id: string;
  label: string;
  url: string;
  alt: string;
};

/** Перемикач планувань із повноекранним переглядом. */
export function ApartmentPlanViewer({ tabs }: { tabs: PlanTab[] }) {
  const [activeId, setActiveId] = useState(tabs[0]?.id ?? '');
  const [zoomed, setZoomed] = useState(false);

  const active = tabs.find((tab) => tab.id === activeId) ?? tabs[0];
  if (!active) return null;

  return (
    <div className="flex flex-col gap-4">
      <div className="relative aspect-square overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
        <Image
          key={active.id}
          src={active.url}
          alt={active.alt}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-contain p-4"
        />

        <button
          type="button"
          onClick={() => setZoomed(true)}
          aria-label="Відкрити планування на весь екран"
          className="glass absolute right-4 bottom-4 inline-flex size-11 items-center justify-center rounded-[var(--radius-sm)] transition-transform hover:-translate-y-0.5"
        >
          <Maximize2 className="size-4" aria-hidden />
        </button>
      </div>

      {tabs.length > 1 ? (
        <div role="tablist" aria-label="Види планування" className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={tab.id === active.id}
              onClick={() => setActiveId(tab.id)}
              className={cn(
                'inline-flex h-11 items-center rounded-[var(--radius-full)] border px-5 text-[0.875rem] transition-colors duration-[var(--dur-fast)]',
                tab.id === active.id
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent)]',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      ) : null}

      <Modal open={zoomed} onClose={() => setZoomed(false)} title={active.alt} hideTitle size="xl">
        <div className="relative aspect-square w-full">
          <Image src={active.url} alt={active.alt} fill sizes="90vw" className="object-contain" />
        </div>
      </Modal>
    </div>
  );
}
