import { createElement, createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BaseIcon } from '@/components/ui/BaseIcon';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

describe('BaseIcon', () => {
  it('renders decorative icons with size and stroke controls', () => {
    const ref = createRef<SVGSVGElement>();
    const { container } = render(
      h(BaseIcon, { ref, name: 'Info', size: 'lg', strokeWidth: 1.5, className: 'extra' }),
    );
    const svg = container.querySelector('svg');
    expect(ref.current).toBe(svg);
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('focusable', 'false');
    expect(svg).toHaveAttribute('width', '24');
    expect(svg).toHaveAttribute('stroke-width', '1.5');
    expect(svg?.getAttribute('class')).toContain('size-6');
  });

  it('renders labeled icons as img and supports every size token', () => {
    const { rerender } = render(h(BaseIcon, { name: 'Info', label: 'Information', size: 'xs' }));
    expect(screen.getByRole('img', { name: 'Information' })).toBeInTheDocument();
    rerender(h(BaseIcon, { name: 'Check', size: 'sm', decorative: true }));
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    rerender(h(BaseIcon, { name: 'Check', size: 'md' }));
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('has no axe violations in both modes', async () => {
    const { container, rerender } = render(h(BaseIcon, { name: 'Palette' }));
    await expectNoAxeViolations(container);
    rerender(h(BaseIcon, { name: 'Palette', label: 'Color palette' }));
    await expectNoAxeViolations(container);
  });
});
