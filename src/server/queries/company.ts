import 'server-only';

import { cache } from 'react';

import { prisma } from '@/lib/db';

export type ManagerDto = {
  id: string;
  name: string;
  role: string;
  phone: string;
  email: string;
  photoUrl: string | null;
  languages: string[];
  projectName: string | null;
};

export const getManagers = cache(async (projectId?: string): Promise<ManagerDto[]> => {
  const rows = await prisma.manager.findMany({
    where: projectId ? { OR: [{ projectId }, { projectId: null }] } : undefined,
    orderBy: { sortOrder: 'asc' },
    select: {
      id: true,
      name: true,
      role: true,
      phone: true,
      email: true,
      photoUrl: true,
      languages: true,
      project: { select: { name: true } },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    role: row.role,
    phone: row.phone,
    email: row.email,
    photoUrl: row.photoUrl,
    languages: row.languages,
    projectName: row.project?.name ?? null,
  }));
});

export const getDeveloper = cache(async () => {
  return prisma.developer.findFirst({
    select: {
      name: true,
      legalName: true,
      tagline: true,
      about: true,
      founded: true,
      phone: true,
      email: true,
      address: true,
    },
  });
});
