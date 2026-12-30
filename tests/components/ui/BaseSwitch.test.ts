import { createElement, createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BaseSwitch } from '@/components/ui/BaseSwitch';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

describe('BaseSwitch', () => {
  it('toggles, labels, describes, and forwards refs', async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLButtonElement>();
    const onCheckedChange = vi.fn();
    render(
      h(BaseSwitch, {
        ref,
        label: 'Product updates',
        description: 'Once a month.',
        id: 'updates',
        containerClassName: 'container',
        className: 'switch',
        onCheckedChange,
      }),
    );
    const toggle = screen.getByRole('switch', { name: 'Product updates' });
    expect(ref.current).toBe(toggle);
    expect(toggle).toHaveAttribute('id', 'updates');
    expect(toggle).toHaveAccessibleDescription('Once a month.');
    expect(toggle).not.toBeChecked();
    await user.click(toggle);
    expect(toggle).toBeChecked();
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it('supports hidden and aria-only labels plus external descriptions', async () => {
    const { rerender } = render(
      h(
        'div',
        null,
        h('span', { id: 'desc' }, 'External description'),
        h(BaseSwitch, {
          label: 'Hidden label',
          hideLabel: true,
          'aria-describedby': 'desc',
          defaultChecked: true,
        }),
      ),
    );
    expect(screen.getByText('Hidden label').className).toContain('sr-only');
    const toggle = screen.getByRole('switch', { name: 'Hidden label' });
    expect(toggle).toBeChecked();
    expect(toggle).toHaveAccessibleDescription('External description');

    rerender(h(BaseSwitch, { 'aria-label': 'Notifications' }));
    expect(screen.getByRole('switch', { name: 'Notifications' })).toBeInTheDocument();
  });

  it('supports disabled switches and has no axe violations', async () => {
    const { container } = render(h(BaseSwitch, { label: 'Disabled', disabled: true }));
    expect(screen.getByRole('switch', { name: 'Disabled' })).toBeDisabled();
    await expectNoAxeViolations(container);
  });
});
