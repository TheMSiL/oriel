/**
 * Вставка JSON-LD. Дані формуються на сервері з наших же DTO,
 * тому користувацького вводу тут немає — але екрануємо `<` про всяк випадок.
 */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  const payload = JSON.stringify(data).replace(/</g, '\\u003c');

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: payload }} />;
}
