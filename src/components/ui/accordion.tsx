'use client';

import { AnimatePresence, motion } from 'motion/react';
import { Plus } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

export type AccordionItem = {
  id: string;
  title: string;
  content: ReactNode;
};

type AccordionProps = {
  items: AccordionItem[];
  /** Дозволити відкритими кілька секцій одночасно */
  multiple?: boolean;
  defaultOpen?: string[];
  className?: string;
};

export function Accordion({
  items,
  multiple = false,
  defaultOpen = [],
  className,
}: AccordionProps) {
  const baseId = useId();
  const [open, setOpen] = useState<string[]>(defaultOpen);

  const toggle = (id: string) => {
    setOpen((current) => {
      const isOpen = current.includes(id);
      if (isOpen) return current.filter((value) => value !== id);
      return multiple ? [...current, id] : [id];
    });
  };

  return (
    <div className={cn('flex flex-col', className)}>
      {items.map((item) => {
        const isOpen = open.includes(item.id);

        return (
          <div key={item.id} className="border-b border-[var(--border-subtle)]">
            <h3>
              <button
                type="button"
                id={`${baseId}-trigger-${item.id}`}
                aria-expanded={isOpen}
                aria-controls={`${baseId}-panel-${item.id}`}
                onClick={() => toggle(item.id)}
                className="flex w-full items-center justify-between gap-6 py-6 text-left transition-colors duration-[var(--dur-fast)] hover:text-[var(--accent)]"
              >
                <span className="text-[1.0625rem] font-medium sm:text-[1.1875rem]">
                  {item.title}
                </span>
                <span
                  aria-hidden
                  className={cn(
                    'inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] transition-transform duration-[var(--dur-base)] ease-[var(--ease-out-expo)]',
                    isOpen && 'rotate-45 border-[var(--accent)] text-[var(--accent)]',
                  )}
                >
                  <Plus className="size-4" />
                </span>
              </button>
            </h3>

            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.div
                  id={`${baseId}-panel-${item.id}`}
                  role="region"
                  aria-labelledby={`${baseId}-trigger-${item.id}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <div className="measure pb-7 text-[var(--text-secondary)]">{item.content}</div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
