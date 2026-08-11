import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Download, FileText } from 'lucide-react';

import { JsonLd } from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { EmptyState } from '@/components/ui/empty-state';
import { SectionHeading } from '@/components/ui/section-heading';
import { breadcrumbJsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';
import { formatDate } from '@/lib/utils/format';
import { getProjectDocuments } from '@/server/queries/documents';
import { getProjectBySlug, getProjectSlugs } from '@/server/queries/projects';
import type { DocumentCategory } from '@/types';

export const revalidate = 3600;

const CATEGORY_LABEL: Record<DocumentCategory, string> = {
  PERMITS: 'Дозвільна документація',
  LICENSES: 'Ліцензії',
  LAND: 'Право на землю',
  CERTIFICATES: 'Сертифікати',
  TECHNICAL: 'Технічні документи',
};

const CATEGORY_ORDER: DocumentCategory[] = [
  'PERMITS',
  'LICENSES',
  'LAND',
  'CERTIFICATES',
  'TECHNICAL',
];

type PageProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const slugs = await getProjectSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    return buildMetadata({
      title: 'Комплекс не знайдено',
      description: 'Сторінку не знайдено.',
      path: `/projects/${slug}/documents`,
      noindex: true,
    });
  }

  return buildMetadata({
    title: `Документи ЖК ${project.name}`,
    description: `Дозвільна документація, ліцензії, право на землю, сертифікати та технічні умови ЖК ${project.name}.`,
    path: `/projects/${project.slug}/documents`,
    image: project.ogImage,
  });
}

function formatSize(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1).replace('.', ',')} МБ`;
}

export default async function DocumentsPage({ params }: PageProps) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) notFound();

  const documents = await getProjectDocuments(project.id);

  const grouped = CATEGORY_ORDER.map((category) => ({
    category,
    items: documents.filter((document) => document.category === category),
  })).filter((group) => group.items.length > 0);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Головна', path: '/' },
          { name: 'Житлові комплекси', path: '/projects' },
          { name: project.name, path: `/projects/${project.slug}` },
          { name: 'Документи', path: `/projects/${project.slug}/documents` },
        ])}
      />

      <Container size="wide" className="pt-[calc(var(--header-h)+2rem)] pb-12">
        <Breadcrumbs
          className="mb-8"
          items={[
            { label: 'Головна', href: '/' },
            { label: 'Житлові комплекси', href: '/projects' },
            { label: project.name, href: `/projects/${project.slug}` },
            { label: 'Документи' },
          ]}
        />

        <SectionHeading
          eyebrow={`ЖК ${project.name}`}
          level="h1"
          title="Документи"
          description="Повний пакет дозвільної документації відкритий. Кожен файл можна переглянути й завантажити."
          action={
            <ButtonLink href={`/projects/${project.slug}`} variant="secondary">
              До комплексу
            </ButtonLink>
          }
          className="mb-10"
        />

        <p className="mb-10 rounded-[var(--radius-sm)] bg-[var(--bg-alt)] p-5 text-[0.875rem] text-[var(--text-secondary)]">
          Документи в цьому демонстраційному проєкті — згенеровані заповнювачі. Жодних реальних
          дозвільних документів тут не публікується.
        </p>

        {grouped.length === 0 ? (
          <EmptyState
            title="Документів поки немає"
            description="Пакет документів публікується після отримання дозволу на виконання будівельних робіт."
            action={<ButtonLink href={`/projects/${project.slug}`}>До комплексу</ButtonLink>}
          />
        ) : (
          <div className="flex flex-col gap-11">
            {grouped.map((group) => (
              <section key={group.category} className="flex flex-col gap-6">
                <h2 className="type-h3">{CATEGORY_LABEL[group.category]}</h2>

                <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {group.items.map((document) => (
                    <li key={document.id}>
                      <article className="group flex h-full flex-col border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                        {document.previewImage ? (
                          <div className="relative aspect-[3/4] overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-base)]">
                            <Image
                              src={document.previewImage}
                              alt={`Превʼю: ${document.title}`}
                              fill
                              sizes="(min-width: 1024px) 30vw, 50vw"
                              className="object-cover object-top transition-transform duration-[var(--dur-slow)] ease-[var(--ease-out-expo)] group-hover:scale-[1.02]"
                            />
                          </div>
                        ) : null}

                        <div className="flex flex-1 flex-col gap-3 p-5">
                          <h3 className="text-[0.9375rem] font-medium">{document.title}</h3>

                          <dl className="flex flex-col gap-1 text-[0.75rem] text-[var(--text-muted)]">
                            {document.number ? (
                              <div className="flex justify-between gap-3">
                                <dt>Номер</dt>
                                <dd className="tabular">{document.number}</dd>
                              </div>
                            ) : null}
                            <div className="flex justify-between gap-3">
                              <dt>Дата</dt>
                              <dd className="tabular">{formatDate(document.issuedAt)}</dd>
                            </div>
                            <div className="flex justify-between gap-3">
                              <dt>Файл</dt>
                              <dd className="tabular">PDF · {formatSize(document.sizeBytes)}</dd>
                            </div>
                          </dl>

                          <a
                            href={document.fileUrl}
                            download
                            className="mt-auto inline-flex h-11 items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-strong)] text-[0.875rem] transition-colors duration-[var(--dur-fast)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                          >
                            <Download className="size-4" aria-hidden />
                            Завантажити
                            <span className="sr-only">{document.title}</span>
                          </a>
                        </div>
                      </article>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}

        <p className="mt-11 flex items-start gap-2.5 text-[0.8125rem] text-[var(--text-muted)]">
          <FileText className="mt-0.5 size-4 shrink-0" aria-hidden />
          Не знайшли потрібний документ? Напишіть у відділ продажу — надішлемо витяг або завірену
          копію.
        </p>
      </Container>
    </>
  );
}
