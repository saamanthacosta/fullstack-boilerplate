import { createElement, createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BaseAlert } from '@/components/ui/BaseAlert';
import { BaseButton } from '@/components/ui/BaseButton';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

describe('BaseAlert', () => {
  it('renders tones with default live-region roles, title, action, and ref', () => {
    const ref = createRef<HTMLDivElement>();
    const { rerender } = render(
      h(
        BaseAlert,
        {
          ref,
          tone: 'info',
          title: 'Heads up',
          action: h(BaseButton, { size: 'sm' }, 'Retry'),
          className: 'extra',
        },
        'Info body',
      ),
    );
    expect(ref.current).toBe(screen.getByRole('status'));
    expect(screen.getByText('Heads up')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();

    rerender(h(BaseAlert, { tone: 'warning' }, 'Warning body'));
    expect(screen.getByRole('alert')).toHaveTextContent('Warning body');
    rerender(h(BaseAlert, { tone: 'success' }, 'Success body'));
    expect(screen.getByRole('status')).toHaveTextContent('Success body');
    rerender(h(BaseAlert, { tone: 'danger', role: 'note' }, 'Danger body'));
    expect(screen.getByRole('note')).toHaveTextContent('Danger body');
  });

  it('supports a custom role and has no axe violations', async () => {
    const { container } = render(
      h(BaseAlert, { tone: 'danger', title: 'Failed', role: 'status' }, 'Try again.'),
    );
    expect(screen.getByRole('status')).toHaveTextContent('Failed');
    await expectNoAxeViolations(container);
  });
});
