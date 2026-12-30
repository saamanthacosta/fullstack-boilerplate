import { createElement, createRef } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BaseSelect } from '@/components/ui/BaseSelect';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

const OPTIONS = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'svelte', label: 'Svelte', disabled: true },
];

describe('BaseSelect', () => {
  it('opens, selects an option, skips disabled options, and forwards refs', async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLButtonElement>();
    const onValueChange = vi.fn();
    render(
      h(BaseSelect, {
        ref,
        label: 'Framework',
        placeholder: 'Choose one',
        options: OPTIONS,
        hint: 'Pick one.',
        error: 'Required.',
        id: 'framework',
        hint2: undefined,
        containerClassName: 'container',
        labelClassName: 'label',
        triggerClassName: 'trigger',
        contentClassName: 'content',
        onValueChange,
      } as never),
    );
    const trigger = screen.getByRole('combobox', { name: 'Framework' });
    expect(ref.current).toBe(trigger);
    expect(trigger).toHaveAttribute('id', 'framework');
    expect(trigger).toHaveAttribute('aria-invalid', 'true');
    expect(trigger).toHaveAccessibleDescription('Pick one. Required.');

    await user.click(trigger);
    await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(3));
    expect(screen.getByRole('option', { name: /Svelte/ })).toHaveAttribute('aria-disabled', 'true');
    await user.click(screen.getByRole('option', { name: 'Vue' }));
    expect(onValueChange).toHaveBeenCalledWith('vue');
    await waitFor(() => expect(trigger).toHaveTextContent('Vue'));
  });

  it('supports groups, aria-label, hidden labels, disabled and required states', async () => {
    const user = userEvent.setup();
    render(
      h(
        'div',
        null,
        h(BaseSelect, {
          'aria-label': 'Stack',
          placeholder: 'Choose',
          groups: [{ label: 'Frontend', options: OPTIONS }],
        }),
        h(BaseSelect, {
          label: 'Hidden label',
          hideLabel: true,
          placeholder: 'Hidden',
          options: OPTIONS,
          disabled: true,
          required: true,
        }),
      ),
    );
    const stack = screen.getByRole('combobox', { name: 'Stack' });
    await user.click(stack);
    await waitFor(() => expect(screen.getByText('Frontend')).toBeInTheDocument());
    expect(screen.getByRole('option', { name: 'React' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    const hidden = screen.getByRole('combobox', { name: 'Hidden label' });
    expect(hidden).toBeDisabled();
    expect(screen.getByText('Hidden label').className).toContain('sr-only');
  });

  it('uses aria-labelledby when supplied instead of a label', () => {
    render(
      h(
        'div',
        null,
        h('span', { id: 'external-label' }, 'External label'),
        h(BaseSelect, {
          'aria-label': undefined,
          'aria-labelledby': 'external-label',
          placeholder: 'Choose',
          options: OPTIONS,
        } as never),
      ),
    );
    expect(screen.getByRole('combobox', { name: 'External label' })).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    const user = userEvent.setup();
    const { container } = render(
      h(BaseSelect, {
        label: 'Framework',
        placeholder: 'Choose one',
        options: OPTIONS,
        hint: 'Pick one.',
      }),
    );
    await user.click(screen.getByRole('combobox', { name: 'Framework' }));
    await expectNoAxeViolations(document.body);
    expect(container).toBeInTheDocument();
  });
});
