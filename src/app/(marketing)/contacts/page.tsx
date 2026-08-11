import type { Metadata } from 'next';
import Image from 'next/image';

import { LeadForm } from '@/components/forms/lead-form';
import { LazyMap, type MapMarker } from '@/components/maps';
import { JsonLd } from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { SectionHeading } from '@/components/ui/section-heading';
import { SITE, SOCIAL_LINKS } from '@/data/site';
import { breadcrumbJsonLd, organizationJsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';
import { formatPhone } from '@/lib/utils/format';
import { getManagers } from '@/server/queries/company';
import { getProjectsGeo } from '@/server/queries/projects';

export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: 'Контакти ORIEL',
  description: `Офіс продажу ORIEL: ${SITE.address}. ${SITE.workingHours}. Телефон, пошта та контакти консультантів по кожному комплексу.`,
  path: '/contacts',
});

export default async function ContactsPage() {
  const [managers, geo] = await Promise.all([getManagers(), getProjectsGeo()]);

  const markers: MapMarker[] = [
    {
      id: 'office',
      latitude: SITE.coordinates.lat,
      longitude: SITE.coordinates.lng,
      label: 'Офіс продажу ORIEL',
      sublabel: SITE.address,
      kind: 'project',
    },
    ...geo.map((project) => ({
      id: project.slug,
      latitude: project.latitude,
      longitude: project.longitude,
      label: project.name,
      sublabel: project.district,
      href: `/projects/${project.slug}`,
      kind: 'poi' as const,
    })),
  ];

  return (
    <>
      <JsonLd
        data={[
          organizationJsonLd(),
          breadcrumbJsonLd([
            { name: 'Головна', path: '/' },
            { name: 'Контакти', path: '/contacts' },
          ]),
        ]}
      />

      <Container size="wide" className="pt-[calc(var(--header-h)+2rem)] pb-14">
        <Breadcrumbs
          className="mb-8"
          items={[{ label: 'Головна', href: '/' }, { label: 'Контакти' }]}
        />

        <SectionHeading
          eyebrow="Контакти"
          level="h1"
          title="Приходьте подивитись"
          description="Шоурум із планувальними рішеннями, зразками матеріалів і макетами кварталів. Перегляд майданчика — за попереднім записом."
          className="mb-10"
        />

        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-11">
          <div className="flex flex-col gap-10">
            <div className="flex flex-col gap-5">
              <h2 className="type-h3">Відділ продажу</h2>

              <dl className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <dt className="eyebrow">Телефон</dt>
                  <dd>
                    <a
                      href={`tel:${SITE.phone}`}
                      data-analytics="phone_click"
                      className="tabular font-display text-[1.5rem] transition-colors hover:text-[var(--accent)]"
                    >
                      {formatPhone(SITE.phone)}
                    </a>
                  </dd>
                </div>

                <div className="flex flex-col gap-1">
                  <dt className="eyebrow">Пошта</dt>
                  <dd>
                    <a
                      href={`mailto:${SITE.email}`}
                      className="text-[1.0625rem] transition-colors hover:text-[var(--accent)]"
                    >
                      {SITE.email}
                    </a>
                  </dd>
                </div>

                <div className="flex flex-col gap-1">
                  <dt className="eyebrow">Адреса</dt>
                  <dd className="text-[1.0625rem]">{SITE.address}</dd>
                </div>

                <div className="flex flex-col gap-1">
                  <dt className="eyebrow">Графік</dt>
                  <dd className="text-[1.0625rem]">{SITE.workingHours}</dd>
                </div>
              </dl>

              <div className="flex flex-wrap gap-3">
                <ButtonLink href={`tel:${SITE.phone}`} size="lg">
                  Зателефонувати
                </ButtonLink>
                <ButtonLink href="/apartments" variant="secondary" size="lg">
                  Обрати квартиру
                </ButtonLink>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <h2 className="type-h3">Соцмережі</h2>
              <ul className="flex flex-wrap gap-3">
                {SOCIAL_LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 items-center rounded-[var(--radius-full)] border border-[var(--border-subtle)] px-5 text-[0.875rem] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-col gap-8">
            <section
              aria-labelledby="lead-form-title"
              className="flex flex-col gap-6 border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-7 lg:p-9"
            >
              <div className="flex flex-col gap-2">
                <h2 id="lead-form-title" className="type-h3">
                  Записатись на перегляд
                </h2>
                <p className="text-[0.9375rem] text-[var(--text-secondary)]">
                  Залиште контакти — консультант зателефонує, узгодить час і підбере планування під
                  ваш сценарій.
                </p>
              </div>

              <LeadForm
                type="VIEWING"
                source="contacts-page"
                submitLabel="Записатись на перегляд"
                note="Натискаючи кнопку, ви погоджуєтесь на обробку персональних даних."
              />
            </section>

            <div className="relative min-h-[380px] overflow-hidden border border-[var(--border-subtle)]">
              <LazyMap markers={markers} zoom={12} source="contacts" />
            </div>
          </div>
        </div>
      </Container>

      <section aria-labelledby="managers-title" className="section-y bg-[var(--bg-alt)]">
        <Container size="wide">
          <SectionHeading
            eyebrow="Команда"
            title={<span id="managers-title">З вами працює конкретна людина</span>}
            description="Кожен консультант веде свої комплекси й знає їх до рівня конкретної секції."
          />

          <ul className="mt-9 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {managers.map((manager) => (
              <li key={manager.id} className="flex flex-col gap-4">
                {manager.photoUrl ? (
                  <div className="relative aspect-[4/5] overflow-hidden bg-[var(--bg-base)]">
                    <Image
                      src={manager.photoUrl}
                      alt={manager.name}
                      fill
                      sizes="(min-width: 1024px) 24vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                ) : null}

                <div className="flex flex-col gap-1.5">
                  <h3 className="text-[1.0625rem] font-medium">{manager.name}</h3>
                  <p className="text-[0.8125rem] text-[var(--text-muted)]">{manager.role}</p>
                </div>

                <div className="flex flex-col gap-1 text-[0.875rem]">
                  <a
                    href={`tel:${manager.phone}`}
                    data-analytics="phone_click"
                    className="tabular transition-colors hover:text-[var(--accent)]"
                  >
                    {formatPhone(manager.phone)}
                  </a>
                  <a
                    href={`mailto:${manager.email}`}
                    className="text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)]"
                  >
                    {manager.email}
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
