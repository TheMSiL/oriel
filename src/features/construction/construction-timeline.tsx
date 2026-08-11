import Image from 'next/image';
import Link from 'next/link';

import { Reveal } from '@/components/motion/reveal';
import { cn } from '@/lib/utils/cn';
import { formatDate, monthName } from '@/lib/utils/format';
import type { ConstructionUpdateDto } from '@/types';

type Period = { year: number; months: number[] };

type TimelineProps = {
  updates: ConstructionUpdateDto[];
  periods: Period[];
  basePath: string;
  activeYear: number | null;
  activeMonth: number | null;
};

/**
 * Стрічка ходу будівництва. Фільтр за роком і місяцем — звичайні посилання,
 * тому працює без JS і індексується.
 */
export function ConstructionTimeline({
  updates,
  periods,
  basePath,
  activeYear,
  activeMonth,
}: TimelineProps) {
  const buildHref = (year?: number, month?: number) => {
    const query = new URLSearchParams();
    if (year) query.set('year', String(year));
    if (month) query.set('month', String(month));
    const value = query.toString();
    return value ? `${basePath}?${value}` : basePath;
  };

  const monthsOfActiveYear = periods.find((period) => period.year === activeYear)?.months ?? [];

  const chip = (isActive: boolean) =>
    cn(
      'inline-flex h-11 shrink-0 items-center rounded-[var(--radius-full)] border px-5 text-[0.875rem] transition-colors duration-[var(--dur-fast)]',
      isActive
        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
        : 'border-[var(--border-subtle)] hover:border-[var(--accent)]',
    );

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-4">
        <div role="group" aria-label="Рік" className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          <Link href={buildHref()} className={chip(activeYear === null)}>
            Усі періоди
          </Link>
          {periods.map((period) => (
            <Link
              key={period.year}
              href={buildHref(period.year)}
              className={chip(activeYear === period.year && activeMonth === null)}
            >
              {period.year}
            </Link>
          ))}
        </div>

        {activeYear && monthsOfActiveYear.length > 0 ? (
          <div
            role="group"
            aria-label="Місяць"
            className="no-scrollbar flex gap-2 overflow-x-auto pb-1"
          >
            {monthsOfActiveYear.map((month) => (
              <Link
                key={month}
                href={buildHref(activeYear, month)}
                className={chip(activeMonth === month)}
              >
                {monthName(month)}
              </Link>
            ))}
          </div>
        ) : null}
      </div>

      <ol className="flex flex-col gap-10 lg:gap-10">
        {updates.map((update, index) => (
          <li key={update.id}>
            <article className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-10">
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <time dateTime={update.date} className="eyebrow text-[var(--accent)]">
                    {formatDate(update.date)}
                  </time>
                  <h2 className="type-h3">{update.title}</h2>
                  {update.buildingCode ? (
                    <p className="text-[0.8125rem] text-[var(--text-muted)]">
                      Корпус {update.buildingCode}
                    </p>
                  ) : null}
                </div>

                <p className="measure text-[var(--text-secondary)]">{update.description}</p>

                <div className="flex flex-col gap-5 border-t border-[var(--border-subtle)] pt-6">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-[0.875rem] text-[var(--text-muted)]">
                      Загальна готовність
                    </span>
                    <span className="font-display tabular text-[1.75rem] text-[var(--accent)]">
                      {update.overallProgress}%
                    </span>
                  </div>

                  <ul className="flex flex-col gap-4">
                    {update.stages.map((stage) => (
                      <li key={stage.id} className="flex flex-col gap-1.5">
                        <div className="flex items-baseline justify-between gap-3 text-[0.875rem]">
                          <span className="text-[var(--text-secondary)]">{stage.label}</span>
                          <span className="tabular text-[var(--text-muted)]">
                            {stage.progress}%
                          </span>
                        </div>
                        <div
                          className="h-[3px] w-full overflow-hidden rounded-full bg-[var(--color-gray-light)]"
                          role="img"
                          aria-label={`${stage.label}: ${stage.progress} відсотків`}
                        >
                          <span
                            className="block h-full rounded-full bg-[var(--accent)]"
                            style={{ width: `${stage.progress}%` }}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {update.images.map((image, imageIndex) => (
                  <Reveal
                    key={image.id}
                    variant="fade"
                    delay={imageIndex * 0.05}
                    className={cn(imageIndex === 0 && 'sm:col-span-2')}
                  >
                    <figure className="relative aspect-[4/3] overflow-hidden bg-[var(--color-gray-light)]">
                      <Image
                        src={image.url}
                        alt={image.alt}
                        fill
                        priority={index === 0 && imageIndex === 0}
                        sizes="(min-width: 1024px) 30vw, 100vw"
                        className="object-cover"
                      />
                    </figure>
                  </Reveal>
                ))}
              </div>
            </article>
          </li>
        ))}
      </ol>
    </div>
  );
}
