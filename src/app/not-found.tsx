import type { Metadata } from 'next';

import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';

export const metadata: Metadata = {
  title: 'Сторінку не знайдено',
  description: 'Такої сторінки немає. Оберіть квартиру або поверніться на головну.',
  robots: { index: false, follow: true },
};

/**
 * 404 в архітектурній мові: план поверху, на якому потрібний простір
 * не знайдено — контур є, приміщення немає.
 */
export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />

      <main id="main" className="flex flex-1 items-center">
        <Container size="wide" className="py-11">
          <div className="grid items-center gap-9 lg:grid-cols-[0.95fr_1.05fr] lg:gap-10">
            <div className="flex flex-col gap-7">
              <span className="eyebrow">Помилка 404</span>

              <h1 className="type-display">Такий простір не знайдено</h1>

              <p className="type-lead measure text-[var(--text-secondary)]">
                Сторінка не існує або її адреса змінилася. Продані квартири ми не видаляємо — їхні
                посилання залишаються живими, тож справа, найімовірніше, в описці.
              </p>

              <div className="flex flex-wrap gap-4">
                <ButtonLink href="/" size="lg">
                  На головну
                </ButtonLink>
                <ButtonLink href="/apartments" variant="secondary" size="lg">
                  Обрати квартиру
                </ButtonLink>
              </div>

              <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-2 border-t border-[var(--border-subtle)] pt-6 text-[0.875rem]">
                {[
                  { href: '/projects', label: 'Житлові комплекси' },
                  { href: '/commercial', label: 'Комерція' },
                  { href: '/news', label: 'Новини' },
                  { href: '/contacts', label: 'Контакти' },
                ].map((link) => (
                  <li key={link.href}>
                    <ButtonLink href={link.href} variant="ghost" size="sm">
                      {link.label}
                    </ButtonLink>
                  </li>
                ))}
              </ul>
            </div>

            <figure className="relative">
              <svg
                viewBox="0 0 1200 900"
                className="w-full"
                role="img"
                aria-label="Схематичний план поверху, на якому одне приміщення позначене як не знайдене"
              >
                <rect width="1200" height="900" fill="var(--bg-elevated)" />

                {Array.from({ length: 25 }).map((_, index) => (
                  <line
                    key={`v-${index}`}
                    x1={index * 50}
                    y1="0"
                    x2={index * 50}
                    y2="900"
                    stroke="var(--text-primary)"
                    strokeWidth="0.5"
                    opacity="0.07"
                  />
                ))}
                {Array.from({ length: 19 }).map((_, index) => (
                  <line
                    key={`h-${index}`}
                    x1="0"
                    y1={index * 50}
                    x2="1200"
                    y2={index * 50}
                    stroke="var(--text-primary)"
                    strokeWidth="0.5"
                    opacity="0.07"
                  />
                ))}

                <rect
                  x="120"
                  y="140"
                  width="420"
                  height="300"
                  fill="var(--bg-base)"
                  stroke="var(--text-primary)"
                  strokeWidth="3"
                  opacity="0.55"
                />
                <rect
                  x="660"
                  y="140"
                  width="420"
                  height="300"
                  fill="var(--bg-base)"
                  stroke="var(--text-primary)"
                  strokeWidth="3"
                  opacity="0.55"
                />
                <rect
                  x="120"
                  y="520"
                  width="420"
                  height="240"
                  fill="var(--bg-base)"
                  stroke="var(--text-primary)"
                  strokeWidth="3"
                  opacity="0.55"
                />

                {/* Ненайдене приміщення — лише пунктирний контур */}
                <rect
                  x="660"
                  y="520"
                  width="420"
                  height="240"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="4"
                  strokeDasharray="16 14"
                />
                <text
                  x="870"
                  y="628"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="86"
                  fill="var(--accent)"
                  opacity="0.85"
                >
                  404
                </text>
                <text x="870" y="700" textAnchor="middle" fontSize="24" fill="var(--text-muted)">
                  приміщення не знайдено
                </text>
              </svg>
            </figure>
          </div>
        </Container>
      </main>

      <SiteFooter />
    </div>
  );
}
