import type { Metadata } from 'next';

import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { Container } from '@/components/ui/container';
import { SectionHeading } from '@/components/ui/section-heading';
import { ComparisonTable } from '@/features/apartment-comparison/comparison-table';
import { buildMetadata } from '@/lib/seo/metadata';

/** Сторінка персональна й не має сенсу в пошуку. */
export const metadata: Metadata = buildMetadata({
  title: 'Порівняння квартир',
  description: 'Порівняйте до чотирьох квартир ORIEL за площею, ціною, поверхом і видом з вікон.',
  path: '/apartments/compare',
  noindex: true,
});

export default function ComparePage() {
  return (
    <Container size="wide" className="pt-[calc(var(--header-h)+2rem)] pb-12">
      <Breadcrumbs
        className="mb-8"
        items={[
          { label: 'Головна', href: '/' },
          { label: 'Квартири', href: '/apartments' },
          { label: 'Порівняння' },
        ]}
      />

      <SectionHeading
        eyebrow="Порівняння"
        level="h1"
        title="Чотири квартири поруч"
        description="Список зберігається у вашому браузері й не потребує реєстрації. Найкращі значення в рядку підсвічені."
        className="mb-12"
      />

      <ComparisonTable />
    </Container>
  );
}
