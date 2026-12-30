/**
 * Minimal i18n skeleton: a typed English dictionary with `{placeholder}`
 * interpolation. Swap this module for next-intl / vue-i18n or add locales
 * here when a project needs real translations.
 */
export const en = {
  'nav.label': 'Primary',
  'nav.home': 'Showcase',
  'nav.projects': 'Projects',
  'nav.toggle': 'Toggle navigation',
  'projects.title': 'Projects',
  'projects.description': 'Projects persisted by the Node API, Prisma, and SQLite.',
  'projects.nameLabel': 'Project name',
  'projects.namePlaceholder': 'e.g. Aurora',
  'projects.create': 'Create project',
  'projects.creating': 'Creating…',
  'projects.delete': 'Delete {name}',
  'projects.empty': 'No projects yet. Create the first one.',
  'projects.loading': 'Loading projects',
  'projects.loadError': 'Could not load projects.',
  'projects.createError': 'Could not create the project.',
  'projects.deleteError': 'Could not delete the project.',
  'projects.created': 'Created {name}.',
  'projects.deleted': 'Deleted {name}.',
  'errors.title': 'Something went wrong',
  'errors.body': 'An unexpected error interrupted this page.',
  'errors.retry': 'Try again',
  'notFound.title': 'Page not found',
  'notFound.body': 'The page you are looking for does not exist.',
  'notFound.back': 'Back to the showcase',
} as const;

export type TranslationKey = keyof typeof en;

export function t(key: TranslationKey, vars?: Record<string, string | number>): string {
  const template: string = en[key];
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match,
  );
}
