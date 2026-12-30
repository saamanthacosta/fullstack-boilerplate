import { createElement, createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BaseCheckbox } from '@/components/ui/BaseCheckbox';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

describe('BaseCheckbox', () => {
  it('toggles, labels, describes, errors, and forwards refs', async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLButtonElement>();
    const onCheckedChange = vi.fn();
    render(h('div', { id: 'external' }, 'External note'));
    const { unmount } = render(
      h(
        'div',
        null,
        h('p', { id: 'note' }, 'External note'),
        h(BaseCheckbox, {
          ref,
          label: 'Remember this device',
          description: 'For 30 days.',
          error: 'Required.',
          'aria-describedby': 'note',
          id: 'remember',
          containerClassName: 'container',
          className: 'box',
          onCheckedChange,
        }),
      ),
    );
    const checkbox = screen.getByRole('checkbox', { name: 'Remember this device' });
    expect(ref.current).toBe(checkbox);
    expect(checkbox).toHaveAttribute('id', 'remember');
    expect(checkbox).toHaveAttribute('aria-invalid', 'true');
    expect(checkbox).toHaveAccessibleDescription('External note For 30 days. Required.');
    expect(checkbox).not.toBeChecked();
    await user.click(checkbox);
    expect(checkbox).toBeChecked();
    expect(onCheckedChange).toHaveBeenCalled();
    unmount();
  });

  it('supports hidden labels and indeterminate state', () => {
    const { rerender } = render(
      h(BaseCheckbox, { label: 'Select all', hideLabel: true, checked: 'indeterminate' as never }),
    );
    expect(screen.getByText('Select all').className).toContain('sr-only');
    expect(screen.getByRole('checkbox', { name: 'Select all' })).toHaveAttribute(
      'aria-checked',
      'mixed',
    );

    rerender(h(BaseCheckbox, { key: 'fresh', label: 'Checked', defaultChecked: true }));
    expect(screen.getByRole('checkbox', { name: 'Checked' })).toBeChecked();
  });

  it('supports disabled checkboxes and has no axe violations', async () => {
    const { container } = render(
      h(BaseCheckbox, { label: 'Disabled option', description: 'Unavailable.', disabled: true }),
    );
    expect(screen.getByRole('checkbox', { name: 'Disabled option' })).toBeDisabled();
    await expectNoAxeViolations(container);
  });
});
