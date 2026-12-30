import { createElement, createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BaseBadge } from '@/components/ui/BaseBadge';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

describe('BaseBadge', () => {
  it('renders tones, sizes, a decorative status dot, and forwards refs', () => {
    const ref = createRef<HTMLSpanElement>();
    const { rerender } = render(
      h(BaseBadge, { ref, tone: 'success', size: 'md', dot: true, className: 'extra' }, 'Ready'),
    );
    const badge = screen.getByText('Ready');
    expect(ref.current).toBe(badge);
    expect(badge.className).toContain('bg-success-surface');
    expect(badge.className).toContain('min-h-6');
    expect(badge.className).toContain('extra');
    expect(badge.querySelector('[aria-hidden="true"]')).not.toBeNull();

    for (const tone of ['neutral', 'primary', 'success', 'warning', 'danger', 'info'] as const) {
      rerender(h(BaseBadge, { tone, size: 'sm' }, tone));
      expect(screen.getByText(tone).className).toContain('rounded-full');
    }
  });

  it('defaults to neutral/sm without a dot and has no axe violations', async () => {
    const { container } = render(h(BaseBadge, null, 'Status'));
    const badge = screen.getByText('Status');
    expect(badge.className).toContain('bg-surface-muted');
    expect(badge.querySelector('[aria-hidden="true"]')).toBeNull();
    await expectNoAxeViolations(container);
  });
});
