import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

import { cn } from '@/lib/utils/cn';
import { formatPriceShort, formatQuarter } from '@/lib/utils/format';
import type { ProjectCardDto, ProjectClass, ProjectStatus } from '@/types';

export const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  ANNOUNCED: 'Анонсовано',
  IN_PROGRESS: 'Будується',
  COMMISSIONING: 'Введення в експлуатацію',
  COMPLETED: 'Зданий',
};

export const PROJECT_CLASS_LABEL: Record<ProjectClass, string> = {
  BUSINESS: 'Бізнес-клас',
  PREMIUM: 'Преміумклас',
};

type Variant = 'feature' | 'standard' | 'horizontal';

const RATIO: Record<Variant, string> = {
  feature: 'aspect-[16/10] lg:aspect-[21/9]',
  standard: 'aspect-[4/5]',
  horizontal: 'aspect-[16/10] lg:aspect-[21/9]',
};

const SIZES: Record<Variant, string> = {
  feature: '(min-width: 1024px) 90vw, 100vw',
  standard: '(min-width: 1024px) 45vw, 100vw',
  horizontal: '(min-width: 1024px) 90vw, 100vw',
};

type ProjectCardProps = {
  project: ProjectCardDto;
  variant?: Variant;
  priority?: boolean;
  className?: string;
};

export function ProjectCard({
  project,
  variant = 'standard',
  priority = false,
  className,
}: ProjectCardProps) {
  const isFeature = variant === 'feature';

  return (
    <article className={cn('group relative', className)}>
      <Link
        href={`/projects/${project.slug}`}
        className="block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
        aria-label={`${project.name} — ${project.tagline}`}
      >
        <div
          className={cn('relative overflow-hidden bg-[var(--color-gray-light)]', RATIO[variant])}
        >
          <Image
            src={variant === 'standard' ? project.cardImage : project.heroImage}
            alt={`${project.name} — ${project.tagline}`}
            fill
            priority={priority}
            sizes={SIZES[variant]}
            className="object-cover transition-transform duration-[1200ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.045]"
          />

          <div
            aria-hidden
            className="scrim-bottom absolute inset-0 opacity-90 transition-opacity duration-[var(--dur-slow)] group-hover:opacity-100"
          />

          {/* Статус і клас */}
          <div className="absolute top-5 left-5 flex flex-wrap gap-2">
            <span className="glass-dark inline-flex h-8 items-center rounded-[var(--radius-full)] px-3.5 text-[0.75rem] tracking-[0.04em] text-[var(--text-inverse)] uppercase">
              {PROJECT_STATUS_LABEL[project.status]}
            </span>
            <span className="glass-dark inline-flex h-8 items-center rounded-[var(--radius-full)] px-3.5 text-[0.75rem] tracking-[0.04em] text-[var(--text-inverse)] uppercase">
              {PROJECT_CLASS_LABEL[project.class]}
            </span>
          </div>

          {/* Кутовий маркер переходу */}
          <span
            aria-hidden
            className="glass-dark absolute top-5 right-5 inline-flex size-11 items-center justify-center rounded-full text-[var(--text-inverse)] transition-transform duration-[var(--dur-base)] ease-[var(--ease-out-expo)] group-hover:translate-x-1 group-hover:-translate-y-1"
          >
            <ArrowUpRight className="size-5" />
          </span>

          <div
            className={cn(
              'absolute inset-x-0 bottom-0 flex flex-col gap-4 p-6 sm:p-8',
              isFeature && 'lg:p-12',
            )}
          >
            <div className="flex flex-col gap-2">
              <h3
                className={cn(
                  'font-display tracking-[0.14em] text-[var(--text-inverse)]',
                  isFeature ? 'text-[clamp(2rem,5vw,4.5rem)]' : 'text-[clamp(1.5rem,3vw,2.25rem)]',
                )}
              >
                {project.name}
              </h3>
              <p
                className={cn(
                  'text-[var(--text-inverse)] opacity-90',
                  isFeature ? 'type-lead max-w-[36ch]' : 'text-[0.9375rem]',
                )}
              >
                {project.tagline}
              </p>
            </div>

            {/* Метадані з’являються при наведенні, але завжди доступні з клавіатури */}
            <dl
              className={cn(
                'grid gap-x-8 gap-y-3 border-t border-[var(--border-inverse)] pt-4 text-[var(--text-inverse)]',
                'grid-cols-2 sm:grid-cols-4',
                'transition-[opacity,transform] duration-[var(--dur-slow)] ease-[var(--ease-out-expo)]',
                'translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100',
                'group-focus-within:translate-y-0 group-focus-within:opacity-100',
                'motion-reduce:translate-y-0 motion-reduce:opacity-100',
              )}
            >
              <div className="flex flex-col gap-1">
                <dt className="text-[0.6875rem] tracking-[0.14em] text-[var(--text-inverse-muted)] uppercase">
                  Район
                </dt>
                <dd className="text-[0.9375rem]">{project.district}</dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-[0.6875rem] tracking-[0.14em] text-[var(--text-inverse-muted)] uppercase">
                  Поверховість
                </dt>
                <dd className="tabular text-[0.9375rem]">
                  {project.floorsMin === project.floorsMax
                    ? project.floorsMax
                    : `${project.floorsMin}–${project.floorsMax}`}
                </dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-[0.6875rem] tracking-[0.14em] text-[var(--text-inverse-muted)] uppercase">
                  Здача
                </dt>
                <dd className="tabular text-[0.9375rem]">
                  {formatQuarter(project.completionQuarter, project.completionYear)}
                </dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-[0.6875rem] tracking-[0.14em] text-[var(--text-inverse-muted)] uppercase">
                  {project.priceFromMinor ? 'Ціна від' : 'Квартири'}
                </dt>
                <dd className="tabular text-[0.9375rem]">
                  {project.priceFromMinor ? formatPriceShort(project.priceFromMinor) : 'Уточнюйте'}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </Link>
    </article>
  );
}
