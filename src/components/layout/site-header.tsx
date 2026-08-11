import { HeaderClient, type NavProject } from '@/components/layout/header-client';
import { getNavProjects } from '@/server/queries/projects';

/**
 * Server Component: дані для випадаючого меню беруться з БД,
 * клієнту передається лише мінімальний масив.
 */
export async function SiteHeader() {
  let projects: NavProject[] = [];

  try {
    projects = await getNavProjects();
  } catch {
    // Шапка не має падати, якщо БД тимчасово недоступна.
    projects = [];
  }

  return <HeaderClient projects={projects} />;
}
