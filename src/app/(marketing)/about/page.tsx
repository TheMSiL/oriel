import type { Metadata } from 'next';
import Image from 'next/image';

import { CountUp } from '@/components/motion/count-up';
import { ImageReveal } from '@/components/motion/image-reveal';
import { Stagger, StaggerItem } from '@/components/motion/reveal';
import { JsonLd } from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { SectionHeading } from '@/components/ui/section-heading';
import { AWARDS, COMPANY_TIMELINE, SUSTAINABILITY } from '@/data/company-content';
import { SITE } from '@/data/site';
import { breadcrumbJsonLd, organizationJsonLd, websiteJsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';
import { formatPhone } from '@/lib/utils/format';
import { getManagers } from '@/server/queries/company';
import { getDeveloperStats, getProjects } from '@/server/queries/projects';

export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: 'Про компанію ORIEL',
  description:
    'ORIEL проєктує середовище, а не будинки: сімнадцять років на ринку, 11 зданих будинків, понад 3 200 сімей. Історія, філософія, команда та стандарти компанії.',
  path: '/about',
});

const PRINCIPLES = [
  {
    title: 'Тиша як матеріал',
    text: 'Двори без транспорту, розведені вікна сусідніх секцій, звукоізоляція вище нормативу, машинні відділення ліфтів поза житловим ядром.',
  },
  {
    title: 'Світло як планування',
    text: 'Жодної квартири з єдиним вікном на північ. Панорамне скління там, де є на що дивитись, і закрите — там, де потрібна приватність.',
  },
  {
    title: 'Двір як кімната',
    text: 'Сценарії для дитини, підлітка, дорослого й людини похилого віку розведені у просторі, а не накладені один на одного.',
  },
  {
    title: 'Час як якість',
    text: 'Матеріали обираються за станом через п’ятнадцять років: клінкер, натуральний камінь, анодований алюміній, дерево твердих порід.',
  },
];

export default async function AboutPage() {
  const [stats, projects, managers] = await Promise.all([
    getDeveloperStats(),
    getProjects(),
    getManagers(),
  ]);

  const hero = projects[0];

  const numbers = [
    { value: stats.yearsOnMarket, label: 'років на ринку' },
    { value: stats.completedHouses, label: 'зданих будинків' },
    { value: stats.familiesHoused, label: 'сімей у наших будинках', suffix: '+' },
    { value: Math.round(stats.squareMetres / 1000), label: 'тис. м² збудовано' },
  ];

  return (
    <>
      <JsonLd
        data={[
          organizationJsonLd(),
          websiteJsonLd(),
          breadcrumbJsonLd([
            { name: 'Головна', path: '/' },
            { name: 'Про компанію', path: '/about' },
          ]),
        ]}
      />

      <Container size="wide" className="pt-[calc(var(--header-h)+2rem)]">
        <Breadcrumbs
          className="mb-8"
          items={[{ label: 'Головна', href: '/' }, { label: 'Про компанію' }]}
        />

        <SectionHeading
          eyebrow="Про компанію"
          level="h1"
          title="Ми проєктуємо середовище, а не будинки"
          description="ORIEL починає кожен проєкт із питання, як виглядатиме день мешканця. Маршрут від паркінгу до ліфта, тінь у липні, шум від вулиці — це закладається в майстерплан, а фасад з’являється після."
        />
      </Container>

      {hero ? (
        <Container size="wide" className="my-14 lg:my-20">
          <ImageReveal
            src={hero.heroImage}
            alt={`Архітектура комплексу ${hero.name}`}
            ratio="21/9"
            sizes="100vw"
            priority
          />
        </Container>
      ) : null}

      <section aria-labelledby="numbers-title" className="section-y bg-[var(--bg-alt)]">
        <Container size="wide">
          <SectionHeading
            eyebrow="Цифри"
            title={<span id="numbers-title">Сімнадцять років без зупинених будівництв</span>}
            className="max-w-[46ch]"
          />

          <dl className="mt-9 grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
            {numbers.map((item) => (
              <div key={item.label} className="flex flex-col gap-3">
                <dt className="order-2 text-[0.9375rem] text-[var(--text-secondary)]">
                  {item.label}
                </dt>
                <dd className="order-1">
                  <CountUp
                    value={item.value}
                    suffix={item.suffix ?? ''}
                    className="type-numeric font-display block"
                  />
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <section aria-labelledby="timeline-title" className="section-y bg-[var(--bg-base)]">
        <Container size="wide">
          <SectionHeading
            eyebrow="Історія"
            title={<span id="timeline-title">Від однієї реконструкції до чотирьох кварталів</span>}
          />

          <ol className="mt-9 flex flex-col">
            {COMPANY_TIMELINE.map((entry) => (
              <li
                key={entry.year}
                className="grid gap-4 border-b border-[var(--border-subtle)] py-8 lg:grid-cols-[140px_260px_1fr] lg:gap-10"
              >
                <span className="font-display tabular text-[1.75rem] text-[var(--accent)]">
                  {entry.year}
                </span>
                <h3 className="text-[1.0625rem] font-medium">{entry.title}</h3>
                <p className="measure text-[var(--text-secondary)]">{entry.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section
        aria-labelledby="philosophy-title"
        className="section-y bg-[var(--bg-inverse)] text-[var(--text-inverse)]"
      >
        <Container size="wide">
          <SectionHeading
            eyebrow="Філософія"
            tone="inverse"
            title={
              <span id="philosophy-title">Чотири принципи, які проходять крізь усі проєкти</span>
            }
          />

          <Stagger className="mt-9 grid gap-px overflow-hidden bg-[var(--border-inverse)] sm:grid-cols-2">
            {PRINCIPLES.map((principle) => (
              <StaggerItem
                key={principle.title}
                className="flex flex-col gap-4 bg-[var(--bg-inverse)] p-8 lg:p-10"
              >
                <h3 className="type-h3 text-[var(--text-inverse)]">{principle.title}</h3>
                <p className="text-[var(--text-inverse-muted)]">{principle.text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </Container>
      </section>

      <section aria-labelledby="sustainability-title" className="section-y bg-[var(--bg-base)]">
        <Container size="wide">
          <SectionHeading
            eyebrow="Sustainability"
            title={<span id="sustainability-title">Відповідальність, яку можна виміряти</span>}
            description="Ми не декларуємо екологічність — ми показуємо показники, які закладені в проєкти й перевіряються на майданчику."
          />

          <ul className="mt-9 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {SUSTAINABILITY.map((metric) => (
              <li key={metric.label} className="flex flex-col gap-4">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-[0.9375rem] font-medium">{metric.label}</h3>
                  <span className="font-display tabular text-[1.125rem] text-[var(--accent)]">
                    {metric.value}
                  </span>
                </div>

                <div
                  className="h-[3px] w-full overflow-hidden rounded-full bg-[var(--color-gray-light)]"
                  role="img"
                  aria-label={`${metric.label}: ${metric.value}`}
                >
                  <span
                    className="block h-full rounded-full bg-[var(--accent)]"
                    style={{ width: `${Math.round(metric.ratio * 100)}%` }}
                  />
                </div>

                <p className="text-[0.8125rem] text-[var(--text-secondary)]">
                  {metric.description}
                </p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="team-title" className="section-y bg-[var(--bg-alt)]">
        <Container size="wide">
          <SectionHeading
            eyebrow="Команда"
            title={<span id="team-title">Відділ продажу</span>}
            description="З вами працює конкретна людина, а не загальна лінія. Кожен консультант веде свої комплекси."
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

                {manager.languages.length > 0 ? (
                  <p className="text-[0.75rem] text-[var(--text-muted)]">
                    {manager.languages.join(' · ')}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="awards-title" className="section-y bg-[var(--bg-base)]">
        <Container size="wide">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-11">
            <SectionHeading
              eyebrow="Визнання"
              title={<span id="awards-title">Нагороди та партнери</span>}
              description="Проєкти ORIEL веде постійне архітектурне бюро — саме тому вони впізнавані, а не зібрані з тендерів."
            />

            <div className="flex flex-col gap-10">
              <ul className="flex flex-col">
                {AWARDS.map((award) => (
                  <li
                    key={`${award.year}-${award.title}`}
                    className="grid gap-2 border-b border-[var(--border-subtle)] py-5 sm:grid-cols-[90px_1fr_auto] sm:items-baseline sm:gap-6"
                  >
                    <span className="font-display tabular text-[1.125rem] text-[var(--accent)]">
                      {award.year}
                    </span>
                    <span className="text-[0.9375rem]">{award.title}</span>
                    <span className="text-[0.8125rem] text-[var(--text-muted)]">
                      {award.issuer}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-col gap-3 border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-7">
                <h3 className="text-[1.0625rem] font-medium">Архітектурні партнери</h3>
                <p className="text-[var(--text-secondary)]">
                  Бюро Nordwerk Architects — VERDE та SOLEA. Бюро Kessler &amp; Partner — CORTE та
                  RIVA. Обидва партнери ведуть проєкти від концепції до авторського нагляду.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-[var(--bg-deep)]">
        <Container size="wide" className="py-12 lg:py-12">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex max-w-[30ch] flex-col gap-5">
              <span className="eyebrow text-[var(--text-inverse-muted)]">Контакти</span>
              <h2 className="type-display text-[var(--text-inverse)]">Приходьте подивитись</h2>
              <p className="text-[var(--text-inverse-muted)]">
                {SITE.address}. {SITE.workingHours}.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <ButtonLink href="/contacts" size="lg">
                Записатись на перегляд
              </ButtonLink>
              <ButtonLink href={`tel:${SITE.phone}`} variant="inverse" size="lg">
                {formatPhone(SITE.phone)}
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
