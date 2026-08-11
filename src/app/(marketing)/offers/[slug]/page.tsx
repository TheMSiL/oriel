import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Check } from 'lucide-react';

import { ApartmentCard } from '@/components/apartments/apartment-card';
import { JsonLd } from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { EmptyState } from '@/components/ui/empty-state';
import { SectionHeading } from '@/components/ui/section-heading';
import { CompareBar } from '@/features/apartment-comparison/compare-bar';
import { CompareToggle } from '@/features/apartment-comparison/compare-toggle';
import { breadcrumbJsonLd } from '@/lib/seo/json-ld';
import { absoluteUrl, buildMetadata } from '@/lib/seo/metadata';
import { formatDate } from '@/lib/utils/format';
import { getOffer, getOfferApartments, getOfferSlugs } from '@/server/queries/offers';

export const revalidate = 1800;

type PageProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const slugs = await getOfferSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const offer = await getOffer(slug);

  if (!offer) {
    return buildMetadata({
      title: 'Пропозицію не знайдено',
      description: 'Сторінку не знайдено.',
      path: `/offers/${slug}`,
      noindex: true,
    });
  }

  return buildMetadata({
    title: offer.title,
    description: `${offer.subtitle}. ${offer.description}`,
    path: `/offers/${offer.slug}`,
    image: offer.image,
  });
}

export default async function OfferPage({ params }: PageProps) {
  const { slug } = await params;
  const offer = await getOffer(slug);

  if (!offer) notFound();

  const apartments = await getOfferApartments(offer.slug, 6);

  return (
    <>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'Offer',
            name: offer.title,
            description: offer.description,
            url: absoluteUrl(`/offers/${offer.slug}`),
            image: absoluteUrl(offer.image),
            validFrom: offer.startsAt,
            ...(offer.endsAt ? { validThrough: offer.endsAt } : {}),
            seller: { '@id': absoluteUrl('/#organization') },
          },
          breadcrumbJsonLd([
            { name: 'Головна', path: '/' },
            { name: 'Спеціальні умови', path: '/offers' },
            { name: offer.title, path: `/offers/${offer.slug}` },
          ]),
        ]}
      />

      <section className="relative flex min-h-[58svh] flex-col justify-end overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src={offer.image}
            alt={offer.title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="scrim-full absolute inset-0" aria-hidden />
        </div>

        <div
          id="hero-sentinel"
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[40svh]"
        />

        <Container size="wide" className="relative z-10 pt-[calc(var(--header-h)+2rem)] pb-12">
          <Breadcrumbs
            tone="inverse"
            className="mb-8"
            items={[
              { label: 'Головна', href: '/' },
              { label: 'Спеціальні умови', href: '/offers' },
              { label: offer.title },
            ]}
          />

          <div className="flex flex-col gap-5">
            {offer.badge ? (
              <span className="glass-dark inline-flex h-9 w-fit items-center rounded-[var(--radius-full)] px-4 text-[0.8125rem] text-[var(--text-inverse)]">
                {offer.badge}
              </span>
            ) : null}

            <h1 className="type-display max-w-[22ch] text-[var(--text-inverse)]">{offer.title}</h1>
            <p className="type-lead max-w-[48ch] text-[var(--text-inverse-muted)]">
              {offer.subtitle}
            </p>
          </div>
        </Container>
      </section>

      <Container size="wide" className="py-12 lg:py-12">
        <div className="grid gap-9 lg:grid-cols-[1.1fr_0.9fr] lg:gap-11">
          <div className="flex flex-col gap-8">
            <p className="type-lead measure">{offer.description}</p>

            <div className="flex flex-col gap-4">
              <h2 className="type-h3">Умови</h2>
              <ul className="flex flex-col gap-3">
                {offer.conditions.map((condition) => (
                  <li key={condition} className="flex gap-3 text-[var(--text-secondary)]">
                    <Check className="mt-1 size-4 shrink-0 text-[var(--accent)]" aria-hidden />
                    {condition}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <aside className="flex h-fit flex-col gap-5 border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-7">
            <dl className="flex flex-col gap-4">
              <div className="flex items-baseline justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
                <dt className="text-[0.875rem] text-[var(--text-muted)]">Діє з</dt>
                <dd className="tabular">{formatDate(offer.startsAt)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
                <dt className="text-[0.875rem] text-[var(--text-muted)]">Діє до</dt>
                <dd className="tabular">
                  {offer.endsAt ? formatDate(offer.endsAt) : 'Безстроково'}
                </dd>
              </div>
              {offer.projectName ? (
                <div className="flex items-baseline justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
                  <dt className="text-[0.875rem] text-[var(--text-muted)]">Комплекс</dt>
                  <dd>{offer.projectName}</dd>
                </div>
              ) : null}
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-[0.875rem] text-[var(--text-muted)]">Квартир за умовою</dt>
                <dd className="tabular">{offer.apartmentsCount}</dd>
              </div>
            </dl>

            <ButtonLink href="/contacts" size="lg">
              Отримати умови
            </ButtonLink>
          </aside>
        </div>

        <section className="mt-11">
          <SectionHeading
            eyebrow="Квартири за пропозицією"
            title={
              apartments.length > 0
                ? 'Ці планування підпадають під умови'
                : 'Квартири за цією пропозицією'
            }
            level="h3"
            action={
              offer.projectSlug ? (
                <ButtonLink href={`/apartments?project=${offer.projectSlug}`} variant="secondary">
                  Усі квартири комплексу
                </ButtonLink>
              ) : (
                <ButtonLink href="/apartments" variant="secondary">
                  Каталог квартир
                </ButtonLink>
              )
            }
          />

          {apartments.length === 0 ? (
            <EmptyState
              className="mt-10"
              title="Усі квартири за цією пропозицією вже придбані"
              description="Ми регулярно додаємо нові лоти. Залиште контакти — повідомимо, щойно з’являться відповідні планування."
              action={<ButtonLink href="/contacts">Залишити заявку</ButtonLink>}
              secondaryAction={
                <ButtonLink href="/offers" variant="ghost">
                  Інші пропозиції
                </ButtonLink>
              }
            />
          ) : (
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {apartments.map((apartment) => (
                <li key={apartment.id}>
                  <ApartmentCard
                    apartment={apartment}
                    action={<CompareToggle apartment={apartment} variant="icon" />}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      </Container>

      <CompareBar />
    </>
  );
}
