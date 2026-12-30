import { createElement, createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BaseSeparator } from '@/components/ui/BaseSeparator';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

describe('BaseSeparator', () => {
  it('is decorative by default and semantic when requested', () => {
    const ref = createRef<HTMLDivElement>();
    const { rerender, container } = render(h(BaseSeparator, { ref, className: 'extra' }));
    const divider = container.firstElementChild as HTMLDivElement;
    expect(ref.current).toBe(divider);
    expect(divider).toHaveAttribute('aria-hidden', 'true');
    expect(divider).not.toHaveAttribute('role');
    expect(divider.className).toContain('h-px');

    rerender(h(BaseSeparator, { semantic: true, orientation: 'vertical' }));
    const separator = screen.getByRole('separator');
    expect(separator).toHaveAttribute('aria-orientation', 'vertical');
    expect(separator.className).toContain('w-px');

    rerender(h(BaseSeparator, { semantic: true, orientation: 'horizontal' }));
    expect(screen.getByRole('separator')).not.toHaveAttribute('aria-orientation');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      h('div', null, h(BaseSeparator), h(BaseSeparator, { semantic: true })),
    );
    await expectNoAxeViolations(container);
  });
});
