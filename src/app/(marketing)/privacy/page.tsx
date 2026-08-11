import type { Metadata } from 'next';

import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { Container } from '@/components/ui/container';
import { SectionHeading } from '@/components/ui/section-heading';
import { SITE } from '@/data/site';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'Політика конфіденційності',
  description:
    'Які персональні дані збирає ORIEL, навіщо вони потрібні, скільки зберігаються і як їх видалити.',
  path: '/privacy',
});

const SECTIONS = [
  {
    title: 'Які дані ми збираємо',
    paragraphs: [
      'Через форми на сайті ми отримуємо ім’я, номер телефону та, за вашим бажанням, електронну пошту й коментар. Без цих даних ми не зможемо передзвонити й підібрати квартиру.',
      'Автоматично фіксуються технічні дані: сторінка, з якої надійшла заявка, джерело переходу та UTM-мітки рекламної кампанії. Вони потрібні, щоб розуміти, які матеріали справді допомагають, а не витрачати бюджет наосліп.',
    ],
  },
  {
    title: 'Навіщо ми їх використовуємо',
    paragraphs: [
      'Єдина мета — опрацювати ваш запит: зателефонувати, показати квартиру, розрахувати умови придбання, надіслати документи.',
      'Ми не продаємо й не передаємо контакти третім особам для реклами. Дані потрапляють лише в нашу CRM і до консультанта, який веде ваш запит.',
    ],
  },
  {
    title: 'Скільки зберігаємо',
    paragraphs: [
      'Заявки зберігаються протягом трьох років — це строк, у межах якого рішення про купівлю житла зазвичай дозріває.',
      'Ви можете в будь-який момент попросити видалити свої дані. Ми зробимо це протягом п’яти робочих днів і надішлемо підтвердження.',
    ],
  },
  {
    title: 'Cookie та аналітика',
    paragraphs: [
      'Сайт використовує технічні cookie для роботи інтерфейсу — наприклад, щоб запам’ятати список порівняння квартир.',
      'Аналітика збирає знеособлену статистику переглядів і взаємодій. Вона не дозволяє ідентифікувати вас особисто.',
    ],
  },
  {
    title: 'Ваші права',
    paragraphs: [
      'Ви маєте право дізнатись, які дані про вас ми зберігаємо, виправити їх, обмежити обробку або повністю видалити.',
      'Для цього достатньо написати на пошту або зателефонувати у відділ продажу.',
    ],
  },
];

export default function PrivacyPage() {
  return (
    <Container size="narrow" className="pt-[calc(var(--header-h)+2rem)] pb-12">
      <Breadcrumbs
        className="mb-8"
        items={[{ label: 'Головна', href: '/' }, { label: 'Політика конфіденційності' }]}
      />

      <SectionHeading
        eyebrow="Документи"
        level="h1"
        title="Політика конфіденційності"
        description="Коротко і без юридичного туману: які дані ми беремо, навіщо і як їх прибрати."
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
          <h2 className="type-h3">Контакти для запитів</h2>
          <p className="text-[var(--text-secondary)]">
            {SITE.legalName}, {SITE.address}
          </p>
          <a href={`mailto:${SITE.email}`} className="text-[var(--accent)]">
            {SITE.email}
          </a>
          <p className="mt-4 text-[0.8125rem] text-[var(--text-muted)]">
            Це демонстраційний проєкт. Текст політики наведений як приклад структури й не є
            юридичним документом.
          </p>
        </section>
      </div>
    </Container>
  );
}
