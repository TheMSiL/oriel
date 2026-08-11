import { ArrowRight } from 'lucide-react';

import { HeroMedia } from '@/components/home/hero-media';
import { ScrollIndicator } from '@/components/home/scroll-indicator';
import { MaskText } from '@/components/motion/mask-text';
import { Reveal } from '@/components/motion/reveal';
import { ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { formatPriceShort } from '@/lib/utils/format';

type HeroProps = {
  image: string;
  imageAlt: string;
  projectsCount: number;
  availableCount: number;
  priceFromMinor: number | null;
};

export function HomeHero({
  image,
  imageAlt,
  projectsCount,
  availableCount,
  priceFromMinor,
}: HeroProps) {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden"
    >
      <HeroMedia src={image} alt={imageAlt} />

      {/* Сентинел вмикає прозорий режим шапки — див. globals.css */}
      <div
        id="hero-sentinel"
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[70svh]"
      />

      <Container size="wide" className="relative z-10 pt-[calc(var(--header-h)+2rem)] pb-10">
        <div className="flex flex-col gap-10">
          <Reveal variant="fade">
            <span className="eyebrow text-[var(--text-inverse-muted)]">
              ORIEL Development · чотири квартали
            </span>
          </Reveal>

          <h1 id="hero-title" className="type-hero max-w-[16ch] text-[var(--text-inverse)]">
            <MaskText lines={['Простір,', 'у якому', 'залишаються']} delay={0.25} />
          </h1>

          <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
            <Reveal variant="fade" delay={0.5}>
              <p className="type-lead max-w-[46ch] text-[var(--text-inverse-muted)]">
                Ми створюємо не квадратні метри. Ми створюємо середовище для життя — з архітектурою,
                приватністю і щоденним ритмом, продуманими на одному рівні якості.
              </p>
            </Reveal>

            <Reveal variant="fade" delay={0.62}>
              <div className="flex flex-wrap items-center gap-4">
                <ButtonLink href="/apartments" size="lg">
                  Обрати квартиру
                  <ArrowRight className="size-4" aria-hidden />
                </ButtonLink>
                <ButtonLink href="/projects" variant="inverse" size="lg">
                  Житлові комплекси
                </ButtonLink>
              </div>
            </Reveal>
          </div>

          <div className="mt-2 flex flex-col gap-8 border-t border-[var(--border-inverse)] pt-8 sm:flex-row sm:items-center sm:justify-between">
            <dl className="flex flex-wrap items-baseline gap-x-12 gap-y-5">
              <div className="flex flex-col gap-1">
                <dt className="eyebrow text-[var(--text-inverse-muted)]">Комплексів</dt>
                <dd className="tabular font-display text-[1.75rem] text-[var(--text-inverse)]">
                  {projectsCount}
                </dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="eyebrow text-[var(--text-inverse-muted)]">Вільних квартир</dt>
                <dd className="tabular font-display text-[1.75rem] text-[var(--text-inverse)]">
                  {availableCount}
                </dd>
              </div>
              {priceFromMinor ? (
                <div className="flex flex-col gap-1">
                  <dt className="eyebrow text-[var(--text-inverse-muted)]">Ціна від</dt>
                  <dd className="tabular font-display text-[1.75rem] text-[var(--text-inverse)]">
                    {formatPriceShort(priceFromMinor)}
                  </dd>
                </div>
              ) : null}
            </dl>

            <ScrollIndicator />
          </div>
        </div>
      </Container>
    </section>
  );
}
