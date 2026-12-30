import { createElement, createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BaseRadioGroup } from '@/components/ui/BaseRadioGroup';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

describe('BaseRadioGroup', () => {
  it('selects an option and exposes group semantics', async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();
    render(
      h(BaseRadioGroup, {
        ref,
        label: 'Workspace visibility',
        options: [
          { value: 'private', label: 'Private', description: 'Only invited members.' },
          { value: 'team', label: 'Team', description: 'Everyone in your org.' },
          { value: 'public', label: 'Public', disabled: true },
        ],
        defaultValue: 'private',
        onValueChange,
        name: 'visibility',
        required: true,
        orientation: 'horizontal',
        hint: 'Choose one.',
        error: 'Required.',
        id: 'visibility',
        containerClassName: 'container',
        className: 'group',
      }),
    );
    const group = screen.getByRole('radiogroup', { name: 'Workspace visibility' });
    expect(ref.current).toBe(group);
    expect(group).toHaveAttribute('id', 'visibility');
    expect(group).toHaveAttribute('aria-required', 'true');
    expect(group).toHaveAttribute('aria-invalid', 'true');
    expect(group).toHaveAccessibleDescription('Choose one. Required.');

    const team = screen.getByRole('radio', { name: /Team/ });
    expect(team).toHaveAccessibleDescription('Everyone in your org.');
    await user.click(team);
    expect(team).toBeChecked();
    expect(onValueChange).toHaveBeenCalledWith('team');
    expect(screen.getByRole('radio', { name: 'Public' })).toBeDisabled();

    await user.click(screen.getByRole('radio', { name: 'Private' }));
    expect(screen.getByRole('radio', { name: 'Private' })).toBeChecked();
  });

  it('supports hidden labels and disabled groups', () => {
    render(
      h(BaseRadioGroup, {
        label: 'Hidden group',
        hideLabel: true,
        disabled: true,
        orientation: 'vertical',
        options: [{ value: 'a', label: 'A' }],
      }),
    );
    expect(screen.getByText('Hidden group').className).toContain('sr-only');
    expect(screen.getByRole('radio', { name: 'A' })).toBeDisabled();
  });

  it('has no axe violations', async () => {
    const { container } = render(
      h(BaseRadioGroup, {
        label: 'Visibility',
        options: [
          { value: 'private', label: 'Private' },
          { value: 'team', label: 'Team' },
        ],
        defaultValue: 'team',
      }),
    );
    await expectNoAxeViolations(container);
  });
});
