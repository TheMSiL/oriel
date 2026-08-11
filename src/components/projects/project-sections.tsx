import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

import { LeadFormDialog } from '@/components/forms/lead-form-dialog';
import { ImageReveal } from '@/components/motion/image-reveal';
import { Reveal, Stagger, StaggerItem } from '@/components/motion/reveal';
import { PROJECT_CLASS_LABEL, PROJECT_STATUS_LABEL } from '@/components/projects/project-card';
import { Accordion } from '@/components/ui/accordion';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { SectionHeading } from '@/components/ui/section-heading';
import { cn } from '@/lib/utils/cn';
import {
  formatArea,
  formatDistance,
  formatPriceShort,
  formatQuarter,
  formatWalkTime,
} from '@/lib/utils/format';
import type {
  InfrastructureCategory,
  InfrastructurePointDto,
  ProjectDetailDto,
  ProjectImageDto,
} from '@/types';

// ─────────────────────────────────────────────────────────────────────────────
// Hero
// ─────────────────────────────────────────────────────────────────────────────

export function ProjectHero({ project }: { project: ProjectDetailDto }) {
  return (
    <section className="relative flex min-h-[86svh] flex-col justify-end overflow-hidden">
      <div className="absolute inset-0">
        <Image
          src={project.heroImage}
          alt={`ЖК ${project.name} — ${project.tagline}`}
          fill
          priority
          quality={90}
          sizes="100vw"
          className="slow-zoom object-cover"
        />
        <div className="scrim-full absolute inset-0" aria-hidden />
      </div>

      <div
        id="hero-sentinel"
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[60svh]"
      />

      <Container size="wide" className="relative z-10 pt-[calc(var(--header-h)+2rem)] pb-10">
        <Breadcrumbs
          tone="inverse"
          className="mb-8"
          items={[
            { label: 'Головна', href: '/' },
            { label: 'Житлові комплекси', href: '/projects' },
            { label: project.name },
          ]}
        />

        <div className="flex flex-col gap-8">
          <div className="flex flex-wrap gap-2">
            <span className="glass-dark inline-flex h-8 items-center rounded-[var(--radius-full)] px-3.5 text-[0.75rem] tracking-[0.04em] text-[var(--text-inverse)] uppercase">
              {PROJECT_STATUS_LABEL[project.status]}
            </span>
            <span className="glass-dark inline-flex h-8 items-center rounded-[var(--radius-full)] px-3.5 text-[0.75rem] tracking-[0.04em] text-[var(--text-inverse)] uppercase">
              {PROJECT_CLASS_LABEL[project.class]}
            </span>
            <span className="glass-dark inline-flex h-8 items-center rounded-[var(--radius-full)] px-3.5 text-[0.75rem] tracking-[0.04em] text-[var(--text-inverse)] uppercase">
              {project.district}
            </span>
          </div>

          <h1 className="font-display text-[clamp(2.75rem,9vw,8rem)] leading-[0.94] tracking-[0.1em] text-[var(--text-inverse)]">
            {project.name}
          </h1>

          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <p className="type-lead max-w-[46ch] text-[var(--text-inverse-muted)]">
              {project.tagline}. {project.description}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <ButtonLink href={`/projects/${project.slug}/apartments`} size="lg">
                Обрати квартиру
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              <ButtonLink href="#masterplan" variant="inverse" size="lg">
                Генплан
              </ButtonLink>
            </div>
          </div>

          <dl className="mt-2 grid gap-x-10 gap-y-6 border-t border-[var(--border-inverse)] pt-8 sm:grid-cols-2 lg:grid-cols-4">
            <HeroStat label="Будинків" value={String(project.buildingsCount)} />
            <HeroStat
              label="Поверховість"
              value={
                project.floorsMin === project.floorsMax
                  ? String(project.floorsMax)
                  : `${project.floorsMin}–${project.floorsMax}`
              }
            />
            <HeroStat
              label="Здача"
              value={formatQuarter(project.completionQuarter, project.completionYear)}
            />
            <HeroStat
              label={project.priceFromMinor ? 'Ціна від' : 'Вільних квартир'}
              value={
                project.priceFromMinor
                  ? formatPriceShort(project.priceFromMinor)
                  : String(project.availableCount)
              }
            />
          </dl>
        </div>
      </Container>
    </section>
  );
}

function HeroStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <dt className="eyebrow text-[var(--text-inverse-muted)]">{label}</dt>
      <dd className="tabular font-display text-[1.5rem] text-[var(--text-inverse)]">{value}</dd>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Концепція
// ─────────────────────────────────────────────────────────────────────────────

export function ProjectConcept({ project }: { project: ProjectDetailDto }) {
  const paragraphs = project.concept.split('\n\n');

  return (
    <section aria-labelledby="concept-title" className="section-y bg-[var(--bg-base)]">
      <Container size="wide">
        <div className="grid gap-9 lg:grid-cols-[0.85fr_1.15fr] lg:gap-11">
          <div className="flex flex-col gap-8">
            <SectionHeading
              eyebrow="Концепція"
              title={<span id="concept-title">{project.tagline}</span>}
            />
            <Reveal variant="fade">
              <p className="text-[0.875rem] text-[var(--text-muted)]">
                Архітектор проєкту — {project.architect}
              </p>
            </Reveal>
          </div>

          <div className="flex flex-col gap-6">
            {paragraphs.map((paragraph, index) => (
              <Reveal key={paragraph.slice(0, 24)} variant="fade" delay={index * 0.06}>
                <p
                  className={cn(
                    'measure text-[var(--text-secondary)]',
                    index === 0 && 'type-lead text-[var(--text-primary)]',
                  )}
                >
                  {paragraph}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Ключові характеристики
// ─────────────────────────────────────────────────────────────────────────────

export function ProjectHighlights({ project }: { project: ProjectDetailDto }) {
  const facts = [
    { label: 'Площа ділянки', value: `${project.landAreaHa} га` },
    { label: 'Озеленення', value: `${project.greenAreaHa} га` },
    { label: 'Паркомісць', value: String(project.parkingPlaces) },
    { label: 'Висота стелі', value: `${project.ceilingHeight} м` },
    { label: 'Квартир у проєкті', value: String(project.apartmentsTotal) },
    { label: 'Вільних квартир', value: String(project.availableCount) },
  ];

  return (
    <section aria-labelledby="highlights-title" className="section-y bg-[var(--bg-alt)]">
      <Container size="wide">
        <SectionHeading
          eyebrow="Характеристики"
          title={<span id="highlights-title">Що визначає цей квартал</span>}
        />

        <Stagger className="mt-9 grid gap-px overflow-hidden bg-[var(--border-subtle)] sm:grid-cols-2 lg:grid-cols-4">
          {project.highlights.map((highlight) => (
            <StaggerItem
              key={highlight.id}
              className="flex flex-col gap-3 bg-[var(--bg-alt)] p-8 lg:p-9"
            >
              <span className="font-display text-[clamp(1.75rem,3vw,2.5rem)] text-[var(--accent)]">
                {highlight.value}
              </span>
              <h3 className="text-[1.0625rem] font-medium">{highlight.title}</h3>
              {highlight.description ? (
                <p className="text-[0.875rem] text-[var(--text-secondary)]">
                  {highlight.description}
                </p>
              ) : null}
            </StaggerItem>
          ))}
        </Stagger>

        <dl className="mt-10 grid gap-x-10 gap-y-6 border-t border-[var(--border-subtle)] pt-10 sm:grid-cols-3 lg:grid-cols-6">
          {facts.map((fact) => (
            <div key={fact.label} className="flex flex-col gap-1.5">
              <dt className="eyebrow">{fact.label}</dt>
              <dd className="tabular text-[1.125rem]">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Стандарти комплексу
// ─────────────────────────────────────────────────────────────────────────────

const STANDARDS = [
  {
    id: 'territory',
    title: 'Територія',
    text: 'Двір без жодного автомобіля, дощові сади для зливового стоку, багаторічні трави замість газону, який треба стригти щотижня.',
  },
  {
    id: 'lobby',
    title: 'Лобі',
    text: 'Подвійна висота, панорамне скління, натуральний камінь на підлозі, зона очікування та поштові скриньки поза прохідною частиною.',
  },
  {
    id: 'parking',
    title: 'Паркінг',
    text: 'Підземний, із заїздом просто з вулиці. Індивідуальні кладові від 3 до 9 м², велопарковка, мийка для лап, підготовка під EV-зарядку.',
  },
  {
    id: 'security',
    title: 'Безпека',
    text: 'Периметральне відеоспостереження з нічним режимом, контроль доступу за електронним ключем, консьєрж, домофон із відеозвінком на смартфон.',
  },
  {
    id: 'engineering',
    title: 'Технології',
    text: 'Припливно-витяжна вентиляція з рекуперацією, водопідготовка з механічним і вугільним фільтруванням, розумні лічильники, резервне живлення ліфтів.',
  },
  {
    id: 'materials',
    title: 'Матеріали',
    text: 'Клінкер ручного формування, натуральний камінь, анодований алюміній і дерево твердих порід — обрані за станом через п’ятнадцять років.',
  },
];

export function ProjectStandards({ images }: { images: ProjectImageDto[] }) {
  const lobby = images.find((image) => image.category === 'LOBBY');
  const territory = images.find((image) => image.category === 'TERRITORY');

  return (
    <section
      aria-labelledby="standards-title"
      className="section-y bg-[var(--bg-inverse)] text-[var(--text-inverse)]"
    >
      <Container size="wide">
        <SectionHeading
          eyebrow="Стандарт ORIEL"
          tone="inverse"
          title={<span id="standards-title">Шість речей, які не видно на рендері</span>}
          description="Те, що визначає щоденний комфорт, майже ніколи не потрапляє у візуалізацію. Тому ми описуємо це словами."
        />

        <div className="mt-11 grid gap-10 lg:mt-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-11">
          <Stagger className="flex flex-col">
            {STANDARDS.map((standard) => (
              <StaggerItem
                key={standard.id}
                className="flex flex-col gap-3 border-b border-[var(--border-inverse)] py-7"
              >
                <h3 className="type-h3 text-[var(--text-inverse)]">{standard.title}</h3>
                <p className="measure text-[var(--text-inverse-muted)]">{standard.text}</p>
              </StaggerItem>
            ))}
          </Stagger>

          <div className="flex flex-col gap-6 lg:pt-10">
            {territory ? (
              <ImageReveal
                src={territory.url}
                alt={territory.alt}
                ratio="4/3"
                sizes="(min-width: 1024px) 40vw, 100vw"
              />
            ) : null}
            {lobby ? (
              <ImageReveal
                src={lobby.url}
                alt={lobby.alt}
                ratio="3/4"
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="lg:ml-12"
              />
            ) : null}
          </div>
        </div>
      </Container>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Інфраструктура
// ─────────────────────────────────────────────────────────────────────────────

export const INFRASTRUCTURE_LABEL: Record<InfrastructureCategory, string> = {
  SCHOOL: 'Школи',
  KINDERGARTEN: 'Дитячі садки',
  CAFE: 'Кафе',
  RESTAURANT: 'Ресторани',
  SUPERMARKET: 'Супермаркети',
  SPORT: 'Спорт',
  MEDICAL: 'Медицина',
  PARK: 'Парки',
  TRANSPORT: 'Транспорт',
  METRO: 'Метро',
  MALL: 'Торгові центри',
};

export function ProjectInfrastructure({
  project,
  points,
  map,
}: {
  project: ProjectDetailDto;
  points: InfrastructurePointDto[];
  map: React.ReactNode;
}) {
  const closest = [...points].sort((a, b) => a.walkMinutes - b.walkMinutes).slice(0, 4);

  return (
    <section aria-labelledby="infrastructure-title" className="section-y bg-[var(--bg-base)]">
      <Container size="wide">
        <SectionHeading
          eyebrow="Район"
          title={<span id="infrastructure-title">{project.district} за чотири хвилини пішки</span>}
          description={`${project.address}. Усе, що потрібно щодня, — у радіусі пішої досяжності.`}
        />

        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:mt-11 lg:grid-cols-4">
          {closest.map((point) => (
            <div
              key={point.id}
              className="flex flex-col gap-2 border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6"
            >
              <span className="font-display text-[2rem] text-[var(--accent)]">
                {formatWalkTime(point.walkMinutes)}
              </span>
              <span className="text-[0.9375rem]">{point.name}</span>
              <span className="text-[0.8125rem] text-[var(--text-muted)]">
                {INFRASTRUCTURE_LABEL[point.category]} · {formatDistance(point.distanceM)}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-12">
          <div className="relative min-h-[420px] overflow-hidden border border-[var(--border-subtle)] lg:min-h-[540px]">
            {map}
          </div>

          <ul className="no-scrollbar flex max-h-[540px] flex-col divide-y divide-[var(--border-subtle)] overflow-y-auto border-y border-[var(--border-subtle)]">
            {points.map((point) => (
              <li key={point.id} className="flex items-center justify-between gap-6 py-4">
                <span className="flex flex-col gap-1">
                  <span className="text-[0.9375rem]">{point.name}</span>
                  <span className="text-[0.75rem] text-[var(--text-muted)]">
                    {INFRASTRUCTURE_LABEL[point.category]}
                  </span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-1">
                  <span className="tabular text-[0.9375rem]">
                    {formatWalkTime(point.walkMinutes)}
                  </span>
                  <span className="tabular text-[0.75rem] text-[var(--text-muted)]">
                    {formatDistance(point.distanceM)}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Галерея (превʼю) та посилання на розділи
// ─────────────────────────────────────────────────────────────────────────────

export function ProjectGalleryPreview({
  project,
  images,
}: {
  project: ProjectDetailDto;
  images: ProjectImageDto[];
}) {
  const preview = images.slice(0, 5);
  if (preview.length === 0) return null;

  return (
    <section aria-labelledby="gallery-title" className="section-y bg-[var(--bg-alt)]">
      <Container size="wide">
        <SectionHeading
          eyebrow="Галерея"
          title={<span id="gallery-title">Як це виглядатиме</span>}
          action={
            <ButtonLink href={`/projects/${project.slug}/gallery`} variant="secondary">
              Уся галерея
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          }
        />

        <div className="mt-9 grid gap-4 lg:mt-12 lg:grid-cols-12">
          {preview.map((image, index) => (
            <figure
              key={image.id}
              className={cn(
                index === 0 && 'lg:col-span-7',
                index === 1 && 'lg:col-span-5 lg:mt-11',
                index === 2 && 'lg:col-span-4',
                index === 3 && 'lg:col-span-4 lg:mt-10',
                index === 4 && 'lg:col-span-4',
              )}
            >
              <ImageReveal
                src={image.url}
                alt={image.alt}
                ratio={index === 1 ? '3/4' : '4/3'}
                sizes="(min-width: 1024px) 40vw, 100vw"
              />
            </figure>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function ProjectSectionLinks({ project }: { project: ProjectDetailDto }) {
  const links = [
    {
      href: `/projects/${project.slug}/apartments`,
      title: 'Вибір квартири',
      text: 'Будинок → секція → поверх → квартира на фасаді та плані поверху',
    },
    {
      href: `/projects/${project.slug}/construction`,
      title: 'Хід будівництва',
      text: 'Фотозвіти та відсоток готовності за етапами робіт, щомісяця',
    },
    {
      href: `/projects/${project.slug}/gallery`,
      title: 'Галерея',
      text: 'Екстер’єр, територія, лобі, квартири, види та вечірнє освітлення',
    },
    {
      href: `/projects/${project.slug}/documents`,
      title: 'Документи',
      text: 'Дозвільна документація, ліцензії, право на землю, сертифікати',
    },
  ];

  return (
    <section aria-label="Розділи комплексу" className="bg-[var(--bg-base)]">
      <Container size="wide" className="py-10 lg:py-14">
        <ul className="grid gap-px overflow-hidden bg-[var(--border-subtle)] sm:grid-cols-2 lg:grid-cols-4">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="group flex h-full flex-col gap-4 bg-[var(--bg-base)] p-8 transition-colors duration-[var(--dur-fast)] hover:bg-[var(--bg-elevated)]"
              >
                <span className="flex items-start justify-between gap-4">
                  <span className="type-h3">{link.title}</span>
                  <ArrowUpRight
                    aria-hidden
                    className="mt-1 size-5 shrink-0 text-[var(--accent)] transition-transform duration-[var(--dur-base)] ease-[var(--ease-out-expo)] group-hover:translate-x-1 group-hover:-translate-y-1"
                  />
                </span>
                <span className="text-[0.875rem] text-[var(--text-secondary)]">{link.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// FAQ і фінальний CTA
// ─────────────────────────────────────────────────────────────────────────────

export function ProjectFaq({ project }: { project: ProjectDetailDto }) {
  if (project.faqs.length === 0) return null;

  return (
    <section aria-labelledby="faq-title" className="section-y bg-[var(--bg-alt)]">
      <Container size="wide">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-11">
          <SectionHeading
            eyebrow="Питання"
            title={<span id="faq-title">Коротко про головне</span>}
          />
          <Accordion
            items={project.faqs.map((faq) => ({
              id: faq.id,
              title: faq.question,
              content: <p>{faq.answer}</p>,
            }))}
            defaultOpen={project.faqs[0] ? [project.faqs[0].id] : []}
          />
        </div>
      </Container>
    </section>
  );
}

export function ProjectCta({ project }: { project: ProjectDetailDto }) {
  return (
    <section
      aria-labelledby="project-cta-title"
      className="relative overflow-hidden bg-[var(--bg-deep)]"
    >
      <div className="absolute inset-0 opacity-25" aria-hidden>
        <Image src={project.heroImage} alt="" fill sizes="100vw" className="object-cover" />
      </div>

      <Container size="wide" className="relative z-10 py-12 lg:py-12">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div className="flex max-w-[40ch] flex-col gap-6">
            <span className="eyebrow text-[var(--text-inverse-muted)]">Наступний крок</span>
            <h2 id="project-cta-title" className="type-display text-[var(--text-inverse)]">
              Подивіться {project.name} наживо
            </h2>
            <p className="type-lead max-w-[54ch] text-[var(--text-inverse-muted)]">
              Покажемо майданчик, шоурум і планування, які підходять саме вам.
              {project.availableCount > 0 ? ` Зараз вільно ${project.availableCount} квартир.` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <ButtonLink href={`/projects/${project.slug}/apartments`} size="lg">
              Обрати квартиру
            </ButtonLink>
            <LeadFormDialog
              trigger="Записатись на перегляд"
              title={`Перегляд ЖК ${project.name}`}
              description={`${project.district}, ${project.address}. Покажемо майданчик і шоурум.`}
              type="VIEWING"
              source={`project-cta:${project.slug}`}
              projectSlug={project.slug}
              variant="inverse"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}

/** Загальна площа комплексу словами — для мета-описів. */
export function describeProject(project: ProjectDetailDto): string {
  return [
    `${project.buildingsCount} будинки`,
    `${project.floorsMin}–${project.floorsMax} поверхів`,
    `ділянка ${formatArea(project.landAreaHa * 10_000, { unit: false })} м²`,
  ].join(', ');
}
