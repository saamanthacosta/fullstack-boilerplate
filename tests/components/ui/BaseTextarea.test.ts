import { createElement, createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BaseTextarea } from '@/components/ui/BaseTextarea';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

describe('BaseTextarea', () => {
  it('wires label, hint, error, rows, and refs', () => {
    const ref = createRef<HTMLTextAreaElement>();
    render(
      h(BaseTextarea, {
        ref,
        id: 'notes',
        label: 'Notes',
        hint: 'Optional.',
        error: 'Too short.',
        rows: 3,
        containerClassName: 'container',
        className: 'area',
        labelClassName: 'label',
      }),
    );
    const textarea = screen.getByRole('textbox', { name: 'Notes' });
    expect(ref.current).toBe(textarea);
    expect(textarea).toHaveAttribute('id', 'notes');
    expect(textarea).toHaveAttribute('rows', '3');
    expect(textarea).toHaveAttribute('aria-invalid', 'true');
    expect(textarea).toHaveAccessibleDescription('Optional. Too short.');
    expect(textarea.className).toContain('area');
  });

  it('supports aria-label, hidden labels, disabled, and read-only states', () => {
    const { rerender } = render(h(BaseTextarea, { 'aria-label': 'Notes', error: 'Required.' }));
    const notes = screen.getByRole('textbox', { name: 'Notes' });
    expect(notes).toHaveAccessibleDescription('Required.');
    expect(notes).toHaveAttribute('rows', '4');

    rerender(
      h(
        'div',
        null,
        h(BaseTextarea, { label: 'Hidden', hideLabel: true, disabled: true, hint: 'Hint' }),
        h(BaseTextarea, { label: 'Read only', readOnly: true }),
      ),
    );
    expect(screen.getByText('Hidden').className).toContain('sr-only');
    expect(screen.getByRole('textbox', { name: 'Hidden' })).toBeDisabled();
    expect(screen.getByRole('textbox', { name: 'Read only' })).toHaveAttribute('readonly');
  });

  it('has no axe violations', async () => {
    const { container } = render(h(BaseTextarea, { label: 'Notes', hint: 'Optional.' }));
    await expectNoAxeViolations(container);
  });
});
