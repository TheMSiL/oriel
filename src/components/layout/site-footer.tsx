import Link from 'next/link';

import { Logo } from '@/components/layout/logo';
import { Container } from '@/components/ui/container';
import { FOOTER_NAV, SITE, SOCIAL_LINKS } from '@/data/site';
import { formatPhone } from '@/lib/utils/format';
import { getNavProjects } from '@/server/queries/projects';

export async function SiteFooter() {
  let projects: { slug: string; name: string; district: string }[] = [];

  try {
    projects = await getNavProjects();
  } catch {
    projects = [];
  }

  const year = new Date().getFullYear();

  return (
    <footer className="bg-[var(--bg-deep)] text-[var(--text-inverse)]">
      <Container size="wide" className="py-10 lg:py-14">
        <div className="grid gap-9 lg:grid-cols-[1.2fr_2fr]">
          <div className="flex flex-col gap-8">
            <Logo tone="inverse" withDescriptor />

            <p className="max-w-[34ch] text-[1.0625rem] text-[var(--text-inverse-muted)]">
              Ми створюємо не квадратні метри. Ми створюємо середовище для життя.
            </p>

            <div className="flex flex-col gap-2">
              <a
                href={`tel:${SITE.phone}`}
                data-analytics="phone_click"
                className="tabular text-[1.375rem] transition-opacity hover:opacity-70"
              >
                {formatPhone(SITE.phone)}
              </a>
              <a
                href={`mailto:${SITE.email}`}
                className="text-[var(--text-inverse-muted)] transition-opacity hover:opacity-70"
              >
                {SITE.email}
              </a>
              <p className="text-[0.875rem] text-[var(--text-inverse-muted)]">{SITE.address}</p>
              <p className="text-[0.875rem] text-[var(--text-inverse-muted)]">
                {SITE.workingHours}
              </p>
            </div>
          </div>

          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {projects.length > 0 ? (
              <nav aria-label="Житлові комплекси" className="flex flex-col gap-4">
                <h2 className="eyebrow text-[var(--text-inverse-muted)]">Комплекси</h2>
                <ul className="flex flex-col gap-2.5">
                  {projects.map((project) => (
                    <li key={project.slug}>
                      <Link
                        href={`/projects/${project.slug}`}
                        className="inline-flex min-h-9 items-center text-[0.9375rem] text-[var(--text-inverse-muted)] transition-colors hover:text-[var(--text-inverse)]"
                      >
                        {project.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}

            {FOOTER_NAV.map((group) => (
              <nav key={group.title} aria-label={group.title} className="flex flex-col gap-4">
                <h2 className="eyebrow text-[var(--text-inverse-muted)]">{group.title}</h2>
                <ul className="flex flex-col gap-2.5">
                  {group.items.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="inline-flex min-h-9 items-center text-[0.9375rem] text-[var(--text-inverse-muted)] transition-colors hover:text-[var(--text-inverse)]"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}

            <nav aria-label="Соціальні мережі" className="flex flex-col gap-4">
              <h2 className="eyebrow text-[var(--text-inverse-muted)]">Соцмережі</h2>
              <ul className="flex flex-col gap-2.5">
                {SOCIAL_LINKS.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-9 items-center text-[0.9375rem] text-[var(--text-inverse-muted)] transition-colors hover:text-[var(--text-inverse)]"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>

        <div className="mt-11 flex flex-col gap-4 border-t border-[var(--border-inverse)] pt-8 text-[0.8125rem] text-[var(--text-inverse-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {SITE.legalName}. Усі права захищено.
          </p>
          <p className="max-w-[60ch]">
            Зображення мають ілюстративний характер. Наведені ціни не є публічною офертою.
          </p>
        </div>
      </Container>
    </footer>
  );
}
