import 'server-only';

import { cache } from 'react';

import { prisma } from '@/lib/db';
import type { DocumentDto } from '@/types';

export const getProjectDocuments = cache(async (projectId: string): Promise<DocumentDto[]> => {
  const rows = await prisma.document.findMany({
    where: { projectId, isPublished: true },
    orderBy: [{ category: 'asc' }, { sortOrder: 'asc' }],
    include: { file: { select: { id: true, url: true, mimeType: true, sizeBytes: true } } },
  });

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    category: row.category,
    issuedAt: row.issuedAt.toISOString(),
    number: row.number,
    previewImage: row.previewImage,
    fileUrl: row.file.url,
    fileId: row.file.id,
    mimeType: row.file.mimeType,
    sizeBytes: row.file.sizeBytes,
  }));
});
