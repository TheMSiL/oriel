import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

import { LeadFormDialog } from '@/components/forms/lead-form-dialog';
import { CountUp } from '@/components/motion/count-up';
import { ImageReveal } from '@/components/motion/image-reveal';
import { Reveal, Stagger, StaggerItem } from '@/components/motion/reveal';
import { ProjectCard } from '@/components/projects/project-card';
import { ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { SectionHeading } from '@/components/ui/section-heading';
import { PURCHASE_METHODS } from '@/data/company-content';
import { assetPaths } from '@/data/asset-paths';
import { cn } from '@/lib/utils/cn';
import { formatDate, formatMonthYear, formatPriceShort, formatQuarter } from '@/lib/utils/format';
import type { ConstructionUpdateDto, NewsCardDto, ProjectCardDto } from '@/types';

// ─────────────────────────────────────────────────────────────────────────────
// Філософія
// ─────────────────────────────────────────────────────────────────────────────

const PRINCIPLES = [
  {
    title: 'Тиша як матеріал',
    text: 'Двори без транспорту, розведені вікна сусідніх секцій, звукоізоляція вище нормативу, ліфти з машинним відділенням поза житловим ядром.',
  },
  {
    title: 'Світло як планування',
    text: 'Жодної квартири з єдиним вікном на північ. Панорамне скління там, де є на що дивитись, і закрите — там, де потрібна приватність.',
  },
  {
    title: 'Двір як кімната',
    text: 'Територія проєктується як продовження квартири: сценарії для дитини, підлітка й дорослого розведені у просторі, а не накладені один на одного.',
  },
  {
    title: 'Час як якість',
    text: 'Матеріали обираються за станом через п’ятнадцять років, а не в день здачі: клінкер, натуральний камінь, анодований алюміній, дерево.',
  },
];

export function PhilosophySection() {
  return (
    <section aria-labelledby="philosophy-title" className="section-y bg-[var(--bg-base)]">
      <Container size="wide">
        <div className="grid gap-9 lg:grid-cols-[0.9fr_1.1fr] lg:gap-11">
          <div className="flex flex-col gap-10">
            <SectionHeading
              eyebrow="Філософія"
              title={
                <span id="philosophy-title">
                  Ми проєктуємо день мешканця. Фасад з’являється після
                </span>
              }
              description="Спочатку — маршрут, тінь, шум і світло. Лише потім архітектура. Такий порядок неможливо відтворити пізніше: він або закладений у майстерплан, або втрачений назавжди."
            />

            <Reveal variant="fade" delay={0.1}>
              <blockquote className="font-serif-accent border-l border-[var(--accent)] pl-6 text-[clamp(1.5rem,2.4vw,2.125rem)] leading-[1.35] text-[var(--text-primary)] italic">
                «Ми створюємо не квадратні метри. Ми створюємо середовище для життя».
              </blockquote>
            </Reveal>

            <Reveal variant="fade" delay={0.16}>
              <ButtonLink href="/about" variant="ghost">
                Про компанію
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            </Reveal>
          </div>

          <Stagger className="grid gap-px overflow-hidden bg-[var(--border-subtle)] sm:grid-cols-2">
            {PRINCIPLES.map((principle) => (
              <StaggerItem
                key={principle.title}
                className="flex flex-col gap-4 bg-[var(--bg-base)] p-8 lg:p-10"
              >
                <h3 className="type-h3">{principle.title}</h3>
                <p className="text-[var(--text-secondary)]">{principle.text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </Container>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Житлові комплекси — editorial layout, картки різного формату
// ─────────────────────────────────────────────────────────────────────────────

export function ProjectsSection({ projects }: { projects: ProjectCardDto[] }) {
  const [feature, second, third, fourth, ...rest] = projects;

  return (
    <section aria-labelledby="projects-title" className="section-y bg-[var(--bg-alt)]">
      <Container size="wide">
        <SectionHeading
          eyebrow="Житлові комплекси"
          title={<span id="projects-title">Чотири квартали. Чотири різні сценарії життя</span>}
          action={
            <ButtonLink href="/projects" variant="secondary">
              Усі проєкти
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          }
        />

        <div className="mt-9 flex flex-col gap-6 lg:mt-12 lg:gap-8">
          {feature ? <ProjectCard project={feature} variant="feature" /> : null}

          {second || third ? (
            <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
              {second ? <ProjectCard project={second} variant="standard" /> : null}
              {third ? (
                <ProjectCard project={third} variant="standard" className="lg:mt-11" />
              ) : null}
            </div>
          ) : null}

          {fourth ? <ProjectCard project={fourth} variant="horizontal" /> : null}

          {rest.length > 0 ? (
            <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
              {rest.map((project) => (
                <ProjectCard key={project.id} project={project} variant="standard" />
              ))}
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Переваги
// ─────────────────────────────────────────────────────────────────────────────

const ADVANTAGES = [
  {
    number: '01',
    title: 'Майстерплан перед фасадом',
    text: 'Сценарій дня мешканця проєктується першим: маршрут від паркінгу до ліфта, тінь у липні, шум від вулиці.',
  },
  {
    number: '02',
    title: 'Одна архітектурна школа',
    text: 'Усі комплекси веде постійне бюро-партнер — від концепції до авторського нагляду на майданчику.',
  },
  {
    number: '03',
    title: 'Двір без автомобілів',
    text: 'Заїзд у підземний паркінг просто з вулиці. На території залишаються лише пішохідні маршрути.',
  },
  {
    number: '04',
    title: 'Обіцянка, яку видно',
    text: 'Хід будівництва, документи й статуси квартир публікуються відкрито та оновлюються щомісяця.',
  },
  {
    number: '05',
    title: 'Матеріали на 15 років',
    text: 'Клінкер, натуральний камінь, анодований алюміній, дерево твердих порід — за станом через півтора десятиліття.',
  },
  {
    number: '06',
    title: 'Інженерія без компромісів',
    text: 'Рекуперація повітря, водопідготовка, резервне живлення ліфтів і освітлення місць загального користування.',
  },
];

export function AdvantagesSection() {
  return (
    <section aria-labelledby="advantages-title" className="section-y bg-[var(--bg-base)]">
      <Container size="wide">
        <SectionHeading
          eyebrow="Чому ORIEL"
          title={<span id="advantages-title">Шість рішень, які видно щодня</span>}
          className="max-w-[52ch]"
        />

        <Stagger className="mt-9 grid gap-px overflow-hidden bg-[var(--border-subtle)] sm:grid-cols-2 lg:mt-12 lg:grid-cols-3">
          {ADVANTAGES.map((advantage) => (
            <StaggerItem
              key={advantage.number}
              className="group flex flex-col gap-5 bg-[var(--bg-base)] p-8 transition-colors duration-[var(--dur-base)] hover:bg-[var(--bg-elevated)] lg:p-10"
            >
              <span className="font-serif-accent text-[2.5rem] leading-none text-[var(--accent)] opacity-60 transition-opacity duration-[var(--dur-base)] group-hover:opacity-100">
                {advantage.number}
              </span>
              <h3 className="type-h3">{advantage.title}</h3>
              <p className="text-[var(--text-secondary)]">{advantage.text}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Архітектура — editorial-сцена з асиметрією
// ─────────────────────────────────────────────────────────────────────────────

export function ArchitectureSection({ projects }: { projects: ProjectCardDto[] }) {
  const primary = projects[0];
  const secondary = projects[1];
  const tertiary = projects[2];

  return (
    <section
      aria-labelledby="architecture-title"
      className="section-y bg-[var(--bg-inverse)] text-[var(--text-inverse)]"
    >
      <Container size="wide">
        <SectionHeading
          eyebrow="Архітектура"
          tone="inverse"
          title={<span id="architecture-title">Матеріал, світло, пропорція</span>}
          description="Ми не женемось за формою заради форми. Фасад має добре виглядати через п’ятнадцять років — на це працюють клінкер, натуральний камінь і бронза, яка темнішає рівномірно."
        />

        <div className="mt-11 grid gap-6 lg:mt-11 lg:grid-cols-12 lg:gap-8">
          {primary ? (
            <figure className="lg:col-span-7">
              <ImageReveal
                src={primary.heroImage}
                alt={`Архітектура комплексу ${primary.name}`}
                ratio="4/3"
                sizes="(min-width: 1024px) 58vw, 100vw"
              />
              <figcaption className="mt-4 text-[0.875rem] text-[var(--text-inverse-muted)]">
                {primary.name} — {primary.tagline}
              </figcaption>
            </figure>
          ) : null}

          {secondary ? (
            <figure className="lg:col-span-5 lg:mt-11">
              <ImageReveal
                src={secondary.cardImage}
                alt={`Архітектура комплексу ${secondary.name}`}
                ratio="3/4"
                sizes="(min-width: 1024px) 40vw, 100vw"
              />
              <figcaption className="mt-4 text-[0.875rem] text-[var(--text-inverse-muted)]">
                {secondary.name} — {secondary.tagline}
              </figcaption>
            </figure>
          ) : null}

          {tertiary ? (
            <figure className="lg:col-span-8 lg:col-start-4">
              <ImageReveal
                src={tertiary.heroImage}
                alt={`Архітектура комплексу ${tertiary.name}`}
                ratio="21/9"
                sizes="(min-width: 1024px) 66vw, 100vw"
              />
              <figcaption className="mt-4 text-[0.875rem] text-[var(--text-inverse-muted)]">
                {tertiary.name} — {tertiary.tagline}
              </figcaption>
            </figure>
          ) : null}
        </div>
      </Container>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Цифри
// ─────────────────────────────────────────────────────────────────────────────

type Stats = {
  yearsOnMarket: number;
  completedHouses: number;
  familiesHoused: number;
  squareMetres: number;
  projectsCount: number;
  apartmentsAvailable: number;
};

export function NumbersSection({ stats }: { stats: Stats }) {
  const items = [
    { value: stats.yearsOnMarket, label: 'років на ринку', suffix: '' },
    { value: stats.completedHouses, label: 'зданих будинків', suffix: '' },
    { value: stats.familiesHoused, label: 'сімей у наших будинках', suffix: '+' },
    { value: Math.round(stats.squareMetres / 1000), label: 'тис. м² збудовано', suffix: '' },
  ];

  return (
    <section aria-labelledby="numbers-title" className="section-y bg-[var(--bg-alt)]">
      <Container size="wide">
        <SectionHeading
          eyebrow="Цифри"
          title={<span id="numbers-title">Сімнадцять років без зупинених будівництв</span>}
          className="max-w-[46ch]"
        />

        <dl className="mt-9 grid gap-12 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4">
          {items.map((item) => (
            <div key={item.label} className="flex flex-col gap-3">
              <dt className="order-2 text-[0.9375rem] text-[var(--text-secondary)]">
                {item.label}
              </dt>
              <dd className="order-1">
                <CountUp
                  value={item.value}
                  suffix={item.suffix}
                  className="type-numeric font-display block text-[var(--text-primary)]"
                />
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Хід будівництва
// ─────────────────────────────────────────────────────────────────────────────

type ConstructionEntry = {
  projectSlug: string;
  projectName: string;
  update: ConstructionUpdateDto;
};

export function ConstructionSection({ entries }: { entries: ConstructionEntry[] }) {
  if (entries.length === 0) return null;

  return (
    <section aria-labelledby="construction-title" className="section-y bg-[var(--bg-base)]">
      <Container size="wide">
        <SectionHeading
          eyebrow="Хід будівництва"
          title={<span id="construction-title">Оновлюємо щомісяця по кожному корпусу</span>}
          description="Фотозвіт, відсоток готовності за етапами робіт і коментар технічного нагляду. Без прикрас."
        />

        <div className="mt-9 grid gap-6 lg:mt-12 lg:grid-cols-3 lg:gap-8">
          {entries.map((entry) => {
            const cover = entry.update.images[0];

            return (
              <article
                key={entry.update.id}
                className="group flex flex-col border border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
              >
                <Link
                  href={`/projects/${entry.projectSlug}/construction`}
                  className="flex flex-1 flex-col focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  {cover ? (
                    <div className="relative aspect-[4/3] overflow-hidden bg-[var(--color-gray-light)]">
                      <Image
                        src={cover.url}
                        alt={cover.alt}
                        fill
                        sizes="(min-width: 1024px) 32vw, 100vw"
                        className="object-cover transition-transform duration-[1000ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
                      />
                      <span className="glass-dark absolute top-4 left-4 inline-flex h-8 items-center rounded-[var(--radius-full)] px-3.5 text-[0.75rem] tracking-[0.04em] text-[var(--text-inverse)] uppercase">
                        {formatMonthYear(entry.update.month, entry.update.year)}
                      </span>
                    </div>
                  ) : null}

                  <div className="flex flex-1 flex-col gap-5 p-6">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="font-display text-[1.125rem] tracking-[0.12em]">
                        {entry.projectName}
                      </h3>
                      <span className="tabular text-[1.375rem] text-[var(--accent)]">
                        {entry.update.overallProgress}%
                      </span>
                    </div>

                    <ul className="flex flex-col gap-3">
                      {entry.update.stages.slice(0, 4).map((stage) => (
                        <li key={stage.id} className="flex flex-col gap-1.5">
                          <div className="flex items-baseline justify-between gap-3 text-[0.8125rem]">
                            <span className="text-[var(--text-secondary)]">{stage.label}</span>
                            <span className="tabular text-[var(--text-muted)]">
                              {stage.progress}%
                            </span>
                          </div>
                          <div
                            className="h-[3px] w-full overflow-hidden rounded-full bg-[var(--color-gray-light)]"
                            role="presentation"
                          >
                            <span
                              className="block h-full rounded-full bg-[var(--accent)] transition-[width] duration-[1200ms] ease-[var(--ease-out-expo)]"
                              style={{ width: `${stage.progress}%` }}
                            />
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Способи придбання
// ─────────────────────────────────────────────────────────────────────────────

export function PurchaseSection() {
  return (
    <section aria-labelledby="purchase-title" className="section-y bg-[var(--bg-alt)]">
      <Container size="wide">
        <SectionHeading
          eyebrow="Способи придбання"
          title={<span id="purchase-title">Чотири способи. Один рівень прозорості</span>}
          action={
            <ButtonLink href="/offers" variant="secondary">
              Спеціальні умови
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          }
        />

        <Stagger className="mt-9 grid gap-px overflow-hidden bg-[var(--border-subtle)] sm:grid-cols-2 lg:mt-12 lg:grid-cols-4">
          {PURCHASE_METHODS.map((method) => (
            <StaggerItem
              key={method.id}
              className="flex flex-col gap-5 bg-[var(--bg-alt)] p-8 lg:p-9"
            >
              <h3 className="type-h3">{method.title}</h3>
              <p className="text-[0.9375rem] text-[var(--text-secondary)]">{method.summary}</p>
              <ul className="mt-auto flex flex-col gap-2 border-t border-[var(--border-subtle)] pt-5">
                {method.details.map((detail) => (
                  <li
                    key={detail}
                    className="flex gap-2.5 text-[0.875rem] text-[var(--text-secondary)]"
                  >
                    <span
                      aria-hidden
                      className="mt-2 block size-1 shrink-0 rounded-full bg-[var(--accent)]"
                    />
                    {detail}
                  </li>
                ))}
              </ul>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Новини
// ─────────────────────────────────────────────────────────────────────────────

export const NEWS_CATEGORY_LABEL: Record<NewsCardDto['category'], string> = {
  COMPANY: 'Компанія',
  CONSTRUCTION: 'Будівництво',
  NEW_PROJECTS: 'Нові проєкти',
  PROMOTIONS: 'Акції',
  ARCHITECTURE: 'Архітектура',
  LIFESTYLE: 'Lifestyle',
};

export function NewsSection({ articles }: { articles: NewsCardDto[] }) {
  if (articles.length === 0) return null;

  return (
    <section aria-labelledby="news-title" className="section-y bg-[var(--bg-base)]">
      <Container size="wide">
        <SectionHeading
          eyebrow="Новини"
          title={<span id="news-title">Що відбувається на майданчиках</span>}
          action={
            <ButtonLink href="/news" variant="secondary">
              Усі новини
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          }
        />

        <div className="mt-9 grid gap-8 lg:mt-12 lg:grid-cols-3">
          {articles.map((article) => (
            <article key={article.id} className="group flex flex-col gap-5">
              <Link
                href={`/news/${article.slug}`}
                className="flex flex-col gap-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
              >
                <div className="relative aspect-[3/2] overflow-hidden bg-[var(--color-gray-light)]">
                  <Image
                    src={article.coverImage}
                    alt={article.coverAlt}
                    fill
                    sizes="(min-width: 1024px) 32vw, 100vw"
                    className="object-cover transition-transform duration-[1000ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
                  />
                </div>

                <div className="flex items-center gap-3 text-[0.75rem] text-[var(--text-muted)]">
                  <span className="tracking-[0.14em] text-[var(--accent)] uppercase">
                    {NEWS_CATEGORY_LABEL[article.category]}
                  </span>
                  <span aria-hidden>·</span>
                  <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
                </div>

                <h3 className="type-h3 transition-colors duration-[var(--dur-fast)] group-hover:text-[var(--accent)]">
                  {article.title}
                </h3>
                <p className="text-[0.9375rem] text-[var(--text-secondary)]">{article.excerpt}</p>
              </Link>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Фінальний CTA
// ─────────────────────────────────────────────────────────────────────────────

export function CtaSection({
  availableCount,
  priceFromMinor,
}: {
  availableCount: number;
  priceFromMinor: number | null;
}) {
  return (
    <section aria-labelledby="cta-title" className="relative overflow-hidden bg-[var(--bg-deep)]">
      <div className="absolute inset-0 opacity-30" aria-hidden>
        <Image
          src={assetPaths.projectHero('verde')}
          alt=""
          fill
          sizes="100vw"
          className="object-cover"
        />
      </div>

      <Container size="wide" className="relative z-10 py-14 lg:py-14">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div className="flex max-w-[40ch] flex-col gap-6">
            <span className="eyebrow text-[var(--text-inverse-muted)]">Наступний крок</span>
            <h2 id="cta-title" className="type-display text-[var(--text-inverse)]">
              Подивіться, як ви тут житимете
            </h2>
            <p className="type-lead max-w-[54ch] text-[var(--text-inverse-muted)]">
              {availableCount} вільних квартир
              {priceFromMinor ? ` від ${formatPriceShort(priceFromMinor)}` : ''}. Оберіть будинок,
              секцію й поверх — або залиште заявку, і ми підберемо варіанти під ваш сценарій.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <ButtonLink href="/apartments" size="lg">
              Обрати квартиру
              <ArrowUpRight className="size-4" aria-hidden />
            </ButtonLink>
            <LeadFormDialog
              trigger="Записатись на перегляд"
              title="Запис на перегляд"
              description="Покажемо майданчик, шоурум і планування, які підходять саме вам."
              type="VIEWING"
              source="home-cta"
              variant="inverse"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Інфраструктура та карта
// ─────────────────────────────────────────────────────────────────────────────

export function InfrastructureSection({
  projects,
  children,
}: {
  projects: ProjectCardDto[];
  children?: React.ReactNode;
}) {
  return (
    <section aria-labelledby="infrastructure-title" className="section-y bg-[var(--bg-base)]">
      <Container size="wide">
        <SectionHeading
          eyebrow="Розташування"
          title={<span id="infrastructure-title">Чотири райони — чотири характери</span>}
          description="Кожен квартал вибудуваний навколо свого контексту: парку, південного схилу, історичної забудови або води."
        />

        <div className="mt-9 grid gap-8 lg:mt-12 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
          <div className="relative min-h-[420px] overflow-hidden border border-[var(--border-subtle)] lg:min-h-[560px]">
            {children}
          </div>

          <ul className="flex flex-col divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
            {projects.map((project) => (
              <li key={project.id}>
                <Link
                  href={`/projects/${project.slug}`}
                  className={cn(
                    'group flex items-center justify-between gap-6 py-7 transition-colors duration-[var(--dur-fast)]',
                    'hover:text-[var(--accent)]',
                  )}
                >
                  <span className="flex flex-col gap-1.5">
                    <span className="font-display text-[1.25rem] tracking-[0.12em]">
                      {project.name}
                    </span>
                    <span className="text-[0.875rem] text-[var(--text-muted)]">
                      {project.district} ·{' '}
                      {formatQuarter(project.completionQuarter, project.completionYear)}
                    </span>
                  </span>

                  <span className="flex items-center gap-5">
                    <span className="hidden text-right sm:block">
                      <span className="block text-[0.6875rem] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                        Вільно
                      </span>
                      <span className="tabular block text-[1rem]">{project.availableCount}</span>
                    </span>
                    <ArrowUpRight
                      aria-hidden
                      className="size-5 shrink-0 transition-transform duration-[var(--dur-base)] ease-[var(--ease-out-expo)] group-hover:translate-x-1 group-hover:-translate-y-1"
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
