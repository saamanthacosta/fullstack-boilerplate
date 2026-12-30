import { createElement, createRef } from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BaseSkeleton } from '@/components/ui/BaseSkeleton';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

describe('BaseSkeleton', () => {
  it('renders all variants, sizes, and modes as aria-hidden placeholders', () => {
    const ref = createRef<HTMLElement>();
    const { rerender, container } = render(
      h(BaseSkeleton, { ref, variant: 'title', size: 'lg', mode: 'block', className: 'extra' }),
    );
    const element = container.firstElementChild as HTMLElement;
    expect(ref.current).toBe(element);
    expect(element.tagName).toBe('DIV');
    expect(element).toHaveAttribute('aria-hidden', 'true');
    expect(element.className).toContain('animate-pulse');
    expect(element.className).toContain('h-9');

    rerender(h(BaseSkeleton, { variant: 'circle', size: 'sm', mode: 'inline' }));
    expect((container.firstElementChild as HTMLElement).tagName).toBe('SPAN');
    expect((container.firstElementChild as HTMLElement).className).toContain('rounded-full');

    rerender(h(BaseSkeleton, { variant: 'rect', size: 'md', mode: 'block' }));
    expect((container.firstElementChild as HTMLElement).className).toContain('h-32');

    rerender(h(BaseSkeleton, { variant: 'text', size: 'sm', mode: 'inline' }));
    expect((container.firstElementChild as HTMLElement).className).toContain('w-24');

    rerender(h(BaseSkeleton, { variant: 'title', size: 'sm', mode: 'inline' }));
    expect((container.firstElementChild as HTMLElement).className).toContain('w-40');

    rerender(h(BaseSkeleton, { variant: 'rect', size: 'lg', mode: 'inline' }));
    expect((container.firstElementChild as HTMLElement).className).toContain('w-40');

    rerender(h(BaseSkeleton, {}));
    expect((container.firstElementChild as HTMLElement).className).toContain('w-full');
  });

  it('has no axe violations', async () => {
    const { container } = render(h('div', null, h(BaseSkeleton)));
    await expectNoAxeViolations(container);
  });
});
