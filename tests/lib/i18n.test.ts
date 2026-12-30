import { describe, expect, it } from 'vitest';
import { en, t } from '@/lib/i18n';

describe('i18n dictionary', () => {
  it('returns plain strings when no variables are passed', () => {
    expect(t('projects.title')).toBe('Projects');
    expect(t('projects.title', {})).toBe('Projects');
    expect(t('projects.empty', { name: 'ignored' })).toBe('No projects yet. Create the first one.');
  });

  it('interpolates known placeholders and leaves unknown ones intact', () => {
    expect(t('projects.delete', { name: 'Aurora' })).toBe('Delete Aurora');
    expect(t('projects.created', { name: 'Lumen' })).toBe('Created Lumen.');
    expect(t('projects.delete', {})).toBe('Delete {name}');
    expect(t('projects.delete', { other: 'x' })).toBe('Delete {name}');
  });

  it('exposes every key as a non-empty string', () => {
    for (const value of Object.values(en)) expect(value.length).toBeGreaterThan(0);
  });
});
