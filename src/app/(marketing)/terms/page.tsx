import type { Metadata } from 'next';

import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { Container } from '@/components/ui/container';
import { SectionHeading } from '@/components/ui/section-heading';
import { SITE } from '@/data/site';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'Умови використання',
  description:
    'Правила користування сайтом ORIEL: статус інформації, ціни, візуалізації та інтелектуальна власність.',
  path: '/terms',
});

const SECTIONS = [
  {
    title: 'Статус інформації',
    paragraphs: [
      'Матеріали сайту мають інформаційний характер. Вони не є публічною офертою у розумінні законодавства й не створюють зобов’язань щодо продажу на наведених умовах.',
      'Актуальні характеристики, ціна та статус конкретної квартири підтверджуються менеджером відділу продажу перед підписанням договору.',
    ],
  },
  {
    title: 'Ціни та доступність',
    paragraphs: [
      'Ціни вказані в гривні й можуть змінюватись. Статуси квартир оновлюються автоматично, проте між бронюванням і оновленням сторінки можлива затримка.',
      'Розрахунки в калькуляторах розтермінування та іпотеки орієнтовні. Іпотечний розрахунок не є пропозицією банку: остаточні умови залежать від страхування, комісій і рішення кредитного комітету.',
    ],
  },
  {
    title: 'Візуалізації',
    paragraphs: [
      'Зображення комплексів, генплани, фасади та плани поверхів мають ілюстративний характер. Остаточні рішення щодо матеріалів, кольорів і благоустрою можуть відрізнятись у межах проєктної документації.',
      'Планування квартир наведені зі схематичними меблями. Меблі не входять у вартість.',
    ],
  },
  {
    title: 'Інтелектуальна власність',
    paragraphs: [
      'Тексти, зображення, знак ORIEL, назви комплексів і програмний код сайту належать девелоперу. Використання без письмової згоди заборонене.',
      'Це демонстраційний проєкт: бренд, комплекси, документи, райони та інфраструктурні об’єкти вигадані. Жодні матеріали реальних забудовників не використовуються.',
    ],
  },
];

export default function TermsPage() {
  return (
    <Container size="narrow" className="pt-[calc(var(--header-h)+2rem)] pb-12">
      <Breadcrumbs
        className="mb-8"
        items={[{ label: 'Головна', href: '/' }, { label: 'Умови використання' }]}
      />

      <SectionHeading
        eyebrow="Документи"
        level="h1"
        title="Умови використання"
        description="Що означає інформація на цьому сайті і чого вона не означає."
        className="mb-10"
      />

      <div className="flex flex-col gap-12">
        {SECTIONS.map((section) => (
          <section key={section.title} className="flex flex-col gap-4">
            <h2 className="type-h3">{section.title}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 32)} className="text-[var(--text-secondary)]">
                {paragraph}
              </p>
            ))}
          </section>
        ))}

        <section className="flex flex-col gap-3 border-t border-[var(--border-subtle)] pt-10">
          <h2 className="type-h3">Реквізити</h2>
          <p className="text-[var(--text-secondary)]">
            {SITE.legalName}, {SITE.address}
          </p>
          <a href={`mailto:${SITE.email}`} className="text-[var(--accent)]">
            {SITE.email}
          </a>
        </section>
      </div>
    </Container>
  );
}
