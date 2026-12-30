import { createElement, createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BaseContainer } from '@/components/ui/BaseContainer';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

describe('BaseContainer', () => {
  it('renders each size and semantic element, forwarding refs', () => {
    const ref = createRef<HTMLElement>();
    const { rerender } = render(
      h(BaseContainer, { ref, size: 'sm', as: 'main', className: 'extra' }, 'Content'),
    );
    expect(ref.current?.tagName).toBe('MAIN');
    expect(screen.getByRole('main').className).toContain('max-w-3xl');

    for (const [size, expected] of [
      ['md', 'max-w-5xl'],
      ['lg', 'max-w-6xl'],
      ['xl', 'max-w-7xl'],
      ['full', 'max-w-none'],
    ] as const) {
      rerender(h(BaseContainer, { size }, 'Content'));
      expect(screen.getByText('Content').className).toContain(expected);
    }
  });

  it('defaults to a div with lg width and has no axe violations', async () => {
    const { container } = render(h(BaseContainer, null, h('p', null, 'Body')));
    const element = container.firstElementChild as HTMLElement;
    expect(element.tagName).toBe('DIV');
    expect(element.className).toContain('max-w-6xl');
    await expectNoAxeViolations(container);
  });
});
