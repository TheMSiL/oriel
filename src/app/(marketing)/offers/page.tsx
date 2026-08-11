import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

import { JsonLd } from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { EmptyState } from '@/components/ui/empty-state';
import { SectionHeading } from '@/components/ui/section-heading';
import { breadcrumbJsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';
import { formatDate, plural } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';
import { getOffers } from '@/server/queries/offers';

export const revalidate = 1800;

export const metadata: Metadata = buildMetadata({
  title: 'Спеціальні умови ORIEL',
  description:
    'Розтермінування до 30 місяців, знижка на перший внесок, паркомісце у подарунок, видова колекція та trade-in. Актуальні умови придбання квартир ORIEL.',
  path: '/offers',
});

export default async function OffersPage() {
  const offers = await getOffers();

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Головна', path: '/' },
          { name: 'Спеціальні умови', path: '/offers' },
        ])}
      />

      <Container size="wide" className="pt-[calc(var(--header-h)+2rem)] pb-12">
        <Breadcrumbs
          className="mb-8"
          items={[{ label: 'Головна', href: '/' }, { label: 'Спеціальні умови' }]}
        />

        <SectionHeading
          eyebrow="Пропозиції"
          level="h1"
          title="Умови, які діють зараз"
          description="Кожна пропозиція має строк, перелік умов і конкретні квартири, на які вона поширюється."
          className="mb-10"
        />

        {offers.length === 0 ? (
          <EmptyState
            title="Активних пропозицій немає"
            description="Залиште контакти — повідомимо, щойно з’являться спеціальні умови."
            action={<ButtonLink href="/contacts">Залишити заявку</ButtonLink>}
            secondaryAction={
              <ButtonLink href="/apartments" variant="ghost">
                Каталог квартир
              </ButtonLink>
            }
          />
        ) : (
          <ul className="flex flex-col gap-6 lg:gap-8">
            {offers.map((offer, index) => (
              <li key={offer.id}>
                <article
                  className={cn(
                    'group relative grid overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-elevated)]',
                    'lg:grid-cols-[0.9fr_1.1fr]',
                    index % 2 === 1 && 'lg:grid-cols-[1.1fr_0.9fr]',
                  )}
                >
                  <div
                    className={cn(
                      'relative aspect-[16/10] overflow-hidden bg-[var(--bg-base)] lg:aspect-auto lg:min-h-[340px]',
                      index % 2 === 1 && 'lg:order-2',
                    )}
                  >
                    <Image
                      src={offer.image}
                      alt={offer.title}
                      fill
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      className="object-cover transition-transform duration-[1000ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.03]"
                    />
                    {offer.badge ? (
                      <span className="glass-dark absolute top-5 left-5 inline-flex h-9 items-center rounded-[var(--radius-full)] px-4 text-[0.8125rem] text-[var(--text-inverse)]">
                        {offer.badge}
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-col gap-5 p-7 lg:p-10">
                    <div className="flex flex-col gap-3">
                      <h2 className="type-h3">
                        <Link
                          href={`/offers/${offer.slug}`}
                          className="after:absolute after:inset-0 focus-visible:outline-none"
                        >
                          {offer.title}
                        </Link>
                      </h2>
                      <p className="text-[var(--text-secondary)]">{offer.subtitle}</p>
                    </div>

                    <ul className="flex flex-col gap-2">
                      {offer.conditions.slice(0, 3).map((condition) => (
                        <li
                          key={condition}
                          className="flex gap-2.5 text-[0.875rem] text-[var(--text-secondary)]"
                        >
                          <span
                            aria-hidden
                            className="mt-2 block size-1 shrink-0 rounded-full bg-[var(--accent)]"
                          />
                          {condition}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-5 text-[0.8125rem] text-[var(--text-muted)]">
                      <span>
                        {offer.projectName ? `ЖК ${offer.projectName} · ` : ''}
                        {offer.apartmentsCount}{' '}
                        {plural(offer.apartmentsCount, ['квартира', 'квартири', 'квартир'])}
                      </span>
                      <span className="flex items-center gap-3">
                        {offer.endsAt ? (
                          <span>до {formatDate(offer.endsAt)}</span>
                        ) : (
                          <span>безстроково</span>
                        )}
                        <ArrowUpRight
                          aria-hidden
                          className="size-4 text-[var(--accent)] transition-transform duration-[var(--dur-base)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                      </span>
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </>
  );
}
