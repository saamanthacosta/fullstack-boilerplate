import { createElement, createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BaseLink } from '@/components/ui/BaseLink';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

describe('BaseLink', () => {
  it('renders inline links with icons and refs', () => {
    const ref = createRef<HTMLAnchorElement>();
    render(
      h(
        BaseLink,
        {
          ref,
          href: '#details',
          variant: 'inline',
          leadingIcon: 'Layers',
          trailingIcon: 'ArrowRight',
          className: 'extra',
        },
        'Read details',
      ),
    );
    const link = screen.getByRole('link', { name: 'Read details' });
    expect(ref.current).toBe(link);
    expect(link.querySelectorAll('svg')).toHaveLength(2);
    expect(link).not.toHaveAttribute('target');
    expect(link).not.toHaveAttribute('rel');
  });

  it('renders each variant', () => {
    const { rerender } = render(h(BaseLink, { href: '#a', variant: 'standalone' }, 'Standalone'));
    expect(screen.getByRole('link').className).toContain('min-h-6');
    rerender(h(BaseLink, { href: '#a', variant: 'block' }, 'Block'));
    expect(screen.getByRole('link').className).toContain('w-full');
    rerender(h(BaseLink, { href: '#a', variant: 'nav' }, 'Nav'));
    expect(screen.getByRole('link').className).toContain('min-h-9');
  });

  it('adds safe new-tab behavior and hidden accessible indication', () => {
    const { rerender } = render(
      h(
        BaseLink,
        {
          href: 'https://example.com',
          newTab: true,
          newTabLabel: '(opens in a new tab)',
          showNewTabIcon: false,
        },
        'External docs',
      ),
    );
    const link = screen.getByRole('link', { name: /External docs\s*\(opens in a new tab\)/ });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link.querySelectorAll('svg')).toHaveLength(0);

    rerender(
      h(
        BaseLink,
        { href: 'https://example.com', newTab: true, newTabLabel: '(opens in a new tab)' },
        'External docs',
      ),
    );
    expect(screen.getByRole('link').querySelectorAll('svg')).toHaveLength(1);
  });

  it('throws when newTabLabel is missing or blank', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() =>
      render(h(BaseLink, { href: 'https://example.com', newTab: true, newTabLabel: ' ' }, 'Bad')),
    ).toThrow('BaseLink newTab mode requires a non-empty newTabLabel.');
    consoleError.mockRestore();
  });

  it('has no axe violations', async () => {
    const { container } = render(h(BaseLink, { href: '#top' }, 'Back to top'));
    await expectNoAxeViolations(container);
  });
});
