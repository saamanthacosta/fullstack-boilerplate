import { createElement, createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BaseButton } from '@/components/ui/BaseButton';
import { BaseInput } from '@/components/ui/BaseInput';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

describe('BaseInput', () => {
  it('wires label, hint, and error associations and forwards refs', () => {
    const ref = createRef<HTMLInputElement>();
    render(
      h(BaseInput, {
        ref,
        id: 'email',
        label: 'Email address',
        hint: 'We never share it.',
        error: 'Enter a valid email.',
        placeholder: 'ada@example.com',
        leadingIcon: 'Mail',
        trailingAction: h(BaseButton, { icon: 'X', 'aria-label': 'Clear', size: 'compact' }),
        containerClassName: 'container',
        className: 'input-class',
        labelClassName: 'label-class',
      }),
    );
    const input = screen.getByRole('textbox', { name: 'Email address' });
    expect(ref.current).toBe(input);
    expect(input).toHaveAttribute('id', 'email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('We never share it. Enter a valid email.');
    expect(screen.getByText('Enter a valid email.')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument();
    expect(input.className).toContain('pl-10');
  });

  it('supports aria-label, hidden labels, disabled/read-only states, and external describedby', () => {
    const { rerender } = render(
      h(
        'div',
        null,
        h('p', { id: 'external' }, 'External note'),
        h(BaseInput, {
          'aria-label': 'Search',
          placeholder: 'Search projects',
          'aria-describedby': 'external',
        }),
      ),
    );
    const search = screen.getByRole('textbox', { name: 'Search' });
    expect(search).toHaveAccessibleDescription('External note');
    expect(search.className).toContain('pl-3');

    rerender(
      h(
        'div',
        null,
        h(BaseInput, { label: 'Hidden', hideLabel: true, disabled: true, hint: 'Disabled hint' }),
        h(BaseInput, { label: 'Read only', readOnly: true }),
      ),
    );
    expect(screen.getByText('Hidden').className).toContain('sr-only');
    expect(screen.getByRole('textbox', { name: 'Hidden' })).toBeDisabled();
    expect(screen.getByRole('textbox', { name: 'Read only' })).toHaveAttribute('readonly');
  });

  it('has no axe violations', async () => {
    const { container } = render(h(BaseInput, { label: 'Name', hint: 'Your display name.' }));
    await expectNoAxeViolations(container);
  });
});
