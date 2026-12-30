import { createElement, createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BaseLoader } from '@/components/ui/BaseLoader';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

describe('BaseLoader', () => {
  it('announces status labels and supports size, mode, and label visibility', () => {
    const ref = createRef<HTMLSpanElement>();
    const { rerender } = render(
      h(BaseLoader, {
        ref,
        label: 'Loading projects',
        labelVisible: true,
        size: 'large',
        mode: 'block',
      }),
    );
    const status = screen.getByRole('status');
    expect(ref.current).toBe(status);
    expect(status).toHaveTextContent('Loading projects');
    expect(status.className).toContain('flex');
    expect(status.querySelector('.animate-spin')).not.toBeNull();

    rerender(h(BaseLoader, { label: 'Syncing', size: 'small' }));
    expect(screen.getByRole('status').querySelector('.sr-only')).toHaveTextContent('Syncing');
    rerender(h(BaseLoader, { label: 'Medium' }));
    expect(screen.getByRole('status').querySelector('.size-4')).not.toBeNull();
  });

  it('renders decorative spinners hidden from assistive technology', () => {
    const { container } = render(h(BaseLoader, { decorative: true }));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull();
  });

  it('throws when status mode has no non-empty label', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(h(BaseLoader, { label: '   ' }))).toThrow(
      'BaseLoader status mode requires a non-empty label.',
    );
    expect(() => render(h(BaseLoader, {} as never))).toThrow(
      'BaseLoader status mode requires a non-empty label.',
    );
    consoleError.mockRestore();
  });

  it('has no axe violations', async () => {
    const { container } = render(h(BaseLoader, { label: 'Loading', labelVisible: true }));
    await expectNoAxeViolations(container);
  });
});
