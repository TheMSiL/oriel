import 'server-only';

/**
 * Мінімальний генератор PDF без зовнішніх залежностей.
 *
 * Достатній для довідкових документів на кшталт картки квартири.
 * Base14-шрифт Helvetica не має кирилиці, тому текст транслітерується —
 * це свідомий компроміс замість вбудовування шрифту на кілька мегабайтів.
 */

const TRANSLIT: Record<string, string> = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'h',
  ґ: 'g',
  д: 'd',
  е: 'e',
  є: 'ie',
  ж: 'zh',
  з: 'z',
  и: 'y',
  і: 'i',
  ї: 'i',
  й: 'i',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ф: 'f',
  х: 'kh',
  ц: 'ts',
  ч: 'ch',
  ш: 'sh',
  щ: 'shch',
  ь: '',
  ю: 'iu',
  я: 'ia',
  '’': "'",
  '—': '-',
  '–': '-',
  '№': 'No',
  '₴': 'UAH',
  '²': '2',
  ' ': ' ',
};

export function transliterate(input: string): string {
  let result = '';

  for (const char of input) {
    const lower = char.toLowerCase();
    const mapped = TRANSLIT[lower];

    if (mapped === undefined) {
      result += char;
      continue;
    }

    result += char === lower ? mapped : mapped.charAt(0).toUpperCase() + mapped.slice(1);
  }

  return result;
}

export type PdfLine = { text: string; size?: number; gap?: number };

export function buildSimplePdf(title: string, lines: PdfLine[]): Buffer {
  const escape = (value: string) => transliterate(value).replace(/([\\()])/g, '\\$1');

  const operations: string[] = [
    'BT /F1 20 Tf 60 780 Td (ORIEL Development) Tj ET',
    `BT /F1 14 Tf 60 752 Td (${escape(title)}) Tj ET`,
    '0.6 w 60 740 m 535 740 l S',
  ];

  let cursor = 706;
  for (const line of lines) {
    if (cursor < 90) break;
    operations.push(`BT /F1 ${line.size ?? 11} Tf 60 ${cursor} Td (${escape(line.text)}) Tj ET`);
    cursor -= line.gap ?? 20;
  }

  operations.push(
    '0.6 w 60 70 m 535 70 l S',
    'BT /F1 8 Tf 60 54 Td (Informational document. Prices are not a public offer.) Tj ET',
  );

  const stream = operations.join('\n');

  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>',
    `<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];

  objects.forEach((body, index) => {
    offsets.push(Buffer.byteLength(pdf, 'latin1'));
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`;
  });

  const xrefOffset = Buffer.byteLength(pdf, 'latin1');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, 'latin1');
}
