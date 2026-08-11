'use client';

import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, Menu, Phone, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Logo } from '@/components/layout/logo';
import { ButtonLink } from '@/components/ui/button';
import { PRIMARY_NAV, SITE } from '@/data/site';
import { useLockBodyScroll } from '@/lib/hooks/use-lock-body-scroll';
import { useScrolledPast } from '@/lib/hooks/use-media-query';
import { cn } from '@/lib/utils/cn';
import { formatPhone } from '@/lib/utils/format';
import type { ProjectStatus } from '@/types';

export type NavProject = {
  slug: string;
  name: string;
  district: string;
  status: ProjectStatus;
};

const STATUS_LABEL: Record<ProjectStatus, string> = {
  ANNOUNCED: 'Анонсовано',
  IN_PROGRESS: 'Будується',
  COMMISSIONING: 'Введення в експлуатацію',
  COMPLETED: 'Зданий',
};

/**
 * Прозорість шапки керується CSS через `body:has(#hero-sentinel)` —
 * без стану в React, тому немає ані мерехтіння при гідратації,
 * ані зайвих ре-рендерів на скролі.
 */
export function HeaderClient({ projects }: { projects: NavProject[] }) {
  const pathname = usePathname();
  const scrolled = useScrolledPast(24);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [renderedPath, setRenderedPath] = useState(pathname);
  const dropdownTimer = useRef<number | null>(null);

  useLockBodyScroll(menuOpen);

  // Скидання шарів при зміні маршруту — коригування стану під час рендеру,
  // а не в ефекті: без зайвого проміжного кадру з відкритим меню.
  if (renderedPath !== pathname) {
    setRenderedPath(pathname);
    setMenuOpen(false);
    setDropdownOpen(false);
  }

  const openDropdown = () => {
    if (dropdownTimer.current) window.clearTimeout(dropdownTimer.current);
    setDropdownOpen(true);
  };

  const closeDropdown = () => {
    dropdownTimer.current = window.setTimeout(() => setDropdownOpen(false), 120);
  };

  const linkClass =
    'inline-flex h-11 items-center px-3 text-[0.875rem] text-[var(--header-fg)] ' +
    'transition-colors duration-[var(--dur-fast)] hover:opacity-70';

  return (
    <>
      <a
        href="#main"
        className="sr-only-focusable fixed top-4 left-4 z-[200] rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 py-3 text-[var(--accent-contrast)]"
      >
        Перейти до основного вмісту
      </a>

      <header
        data-site-header
        data-scrolled={scrolled ? 'true' : 'false'}
        data-menu-open={menuOpen ? 'true' : 'false'}
        className="fixed inset-x-0 top-0 border-b border-[var(--border-subtle)] bg-[rgba(252,251,248,0.82)] shadow-[var(--shadow-xs)] backdrop-blur-[18px] transition-[background-color,box-shadow,border-color] duration-[var(--dur-base)] ease-[var(--ease-out-expo)]"
        style={{ zIndex: 'var(--z-header)' }}
      >
        <div
          className={cn(
            'mx-auto flex w-full max-w-[1680px] items-center justify-between gap-8 px-[var(--container-pad)] transition-[height] duration-[var(--dur-base)] ease-[var(--ease-out-expo)]',
            scrolled ? 'h-[var(--header-h-compact)]' : 'h-[var(--header-h)]',
          )}
        >
          <Logo tone="auto" className="text-[var(--header-fg)]" />

          <nav aria-label="Основна навігація" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {PRIMARY_NAV.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);

                if (item.hasProjectsDropdown) {
                  return (
                    <li
                      key={item.href}
                      className="relative"
                      onMouseEnter={openDropdown}
                      onMouseLeave={closeDropdown}
                    >
                      <Link
                        href={item.href}
                        aria-expanded={dropdownOpen}
                        aria-haspopup="true"
                        onFocus={openDropdown}
                        className={cn(linkClass, 'gap-1.5', active && 'font-medium')}
                      >
                        {item.label}
                        <ChevronDown
                          aria-hidden
                          className={cn(
                            'size-3.5 transition-transform duration-[var(--dur-fast)]',
                            dropdownOpen && 'rotate-180',
                          )}
                        />
                      </Link>

                      <AnimatePresence>
                        {dropdownOpen && projects.length > 0 ? (
                          <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 4 }}
                            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                            className="absolute top-full left-0 w-[min(520px,80vw)] pt-2"
                            style={{ zIndex: 'var(--z-dropdown)' }}
                            onMouseEnter={openDropdown}
                            onMouseLeave={closeDropdown}
                          >
                            <div className="glass overflow-hidden rounded-[var(--radius-md)] p-2">
                              <ul className="grid gap-1 sm:grid-cols-2">
                                {projects.map((project) => (
                                  <li key={project.slug}>
                                    <Link
                                      href={`/projects/${project.slug}`}
                                      className="flex flex-col gap-1 rounded-[var(--radius-sm)] px-4 py-3 text-[var(--text-primary)] transition-colors duration-[var(--dur-fast)] hover:bg-[var(--accent-soft)]"
                                    >
                                      <span className="font-display text-[0.9375rem] tracking-[0.08em]">
                                        {project.name}
                                      </span>
                                      <span className="text-[0.75rem] text-[var(--text-muted)]">
                                        {project.district} · {STATUS_LABEL[project.status]}
                                      </span>
                                    </Link>
                                  </li>
                                ))}
                              </ul>

                              <Link
                                href="/projects"
                                className="mt-1 flex items-center justify-between rounded-[var(--radius-sm)] px-4 py-3 text-[0.8125rem] text-[var(--accent)] transition-colors hover:bg-[var(--accent-soft)]"
                              >
                                Усі житлові комплекси
                                <span aria-hidden>→</span>
                              </Link>
                            </div>
                          </motion.div>
                        ) : null}
                      </AnimatePresence>
                    </li>
                  );
                }

                return (
                  <li key={item.href}>
                    <Link href={item.href} className={cn(linkClass, active && 'font-medium')}>
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="hidden items-center gap-5 lg:flex">
            <a
              href={`tel:${SITE.phone}`}
              data-analytics="phone_click"
              className="tabular text-[0.875rem] text-[var(--header-fg)] transition-opacity duration-[var(--dur-fast)] hover:opacity-70"
            >
              {formatPhone(SITE.phone)}
            </a>

            <ButtonLink href="/apartments" size="sm">
              Обрати квартиру
            </ButtonLink>
          </div>

          <div className="flex items-center gap-1 lg:hidden">
            <a
              href={`tel:${SITE.phone}`}
              aria-label={`Зателефонувати ${formatPhone(SITE.phone)}`}
              data-analytics="phone_click"
              className="inline-flex size-11 items-center justify-center rounded-[var(--radius-sm)] text-[var(--header-fg)]"
            >
              <Phone className="size-5" aria-hidden />
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Відкрити меню"
              aria-expanded={menuOpen}
              className="inline-flex size-11 items-center justify-center rounded-[var(--radius-sm)] text-[var(--header-fg)]"
            >
              <Menu className="size-6" aria-hidden />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} projects={projects} />
    </>
  );
}

function MobileMenu({
  open,
  onClose,
  projects,
}: {
  open: boolean;
  onClose: () => void;
  projects: NavProject[];
}) {
  useEffect(() => {
    if (!open) return;
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Меню сайту"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 flex flex-col bg-[var(--bg-base)] lg:hidden"
          style={{ zIndex: 'var(--z-drawer)' }}
        >
          <div className="flex h-[var(--header-h)] items-center justify-between px-[var(--container-pad)]">
            <Logo />
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрити меню"
              className="-mr-2 inline-flex size-11 items-center justify-center rounded-[var(--radius-sm)]"
            >
              <X className="size-6" aria-hidden />
            </button>
          </div>

          <nav
            aria-label="Мобільна навігація"
            className="flex-1 overflow-y-auto px-[var(--container-pad)] pt-4 pb-10"
          >
            <ul className="flex flex-col">
              {PRIMARY_NAV.map((item, index) => (
                <motion.li
                  key={item.href}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 + index * 0.045, duration: 0.45 }}
                  className="border-b border-[var(--border-subtle)]"
                >
                  <Link
                    href={item.href}
                    className="flex min-h-[64px] items-center text-[1.5rem] tracking-[-0.02em]"
                  >
                    {item.label}
                  </Link>
                </motion.li>
              ))}
            </ul>

            {projects.length > 0 ? (
              <div className="mt-10">
                <p className="eyebrow mb-4">Житлові комплекси</p>
                <ul className="grid grid-cols-2 gap-3">
                  {projects.map((project) => (
                    <li key={project.slug}>
                      <Link
                        href={`/projects/${project.slug}`}
                        className="flex min-h-[72px] flex-col justify-center gap-1 border border-[var(--border-subtle)] px-4 py-3"
                      >
                        <span className="font-display text-[0.9375rem] tracking-[0.08em]">
                          {project.name}
                        </span>
                        <span className="text-[0.75rem] text-[var(--text-muted)]">
                          {project.district}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="mt-10 flex flex-col gap-3">
              <a
                href={`tel:${SITE.phone}`}
                data-analytics="phone_click"
                className="tabular text-[1.25rem]"
              >
                {formatPhone(SITE.phone)}
              </a>
              <a href={`mailto:${SITE.email}`} className="text-[var(--text-secondary)]">
                {SITE.email}
              </a>
              <p className="text-[0.875rem] text-[var(--text-muted)]">{SITE.workingHours}</p>
            </div>
          </nav>

          <div className="border-t border-[var(--border-subtle)] px-[var(--container-pad)] py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <ButtonLink href="/apartments" size="lg" className="w-full">
              Обрати квартиру
            </ButtonLink>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
