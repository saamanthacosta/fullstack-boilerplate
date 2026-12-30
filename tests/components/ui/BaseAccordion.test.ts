import { createElement, createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BaseAccordion } from '@/components/ui/BaseAccordion';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

const ITEMS = [
  { id: 'one', trigger: 'First question', content: 'First answer' },
  { id: 'two', trigger: 'Second question', content: 'Second answer' },
  { id: 'three', trigger: 'Disabled', content: 'Hidden', disabled: true },
];

describe('BaseAccordion', () => {
  it('expands and collapses single collapsible items', async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLDivElement>();
    render(
      h(BaseAccordion, {
        ref,
        type: 'single',
        collapsible: true,
        items: ITEMS,
        headingLevel: 2,
        className: 'extra',
      }),
    );
    const first = screen.getByRole('button', { name: 'First question' });
    expect(first).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('button', { name: 'Disabled' })).toBeDisabled();
    expect(screen.getByRole('heading', { level: 2, name: 'First question' })).toBeInTheDocument();
    await user.click(first);
    expect(first).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('First answer')).toBeVisible();
    await user.click(first);
    expect(first).toHaveAttribute('aria-expanded', 'false');
  });

  it('supports multiple mode and controlled values', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      h(BaseAccordion, {
        type: 'multiple',
        items: ITEMS,
        defaultValue: ['two'],
        onValueChange,
        headingLevel: 4,
      }),
    );
    expect(screen.getByRole('button', { name: 'Second question' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(screen.getByText('Second answer')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'First question' }));
    expect(onValueChange).toHaveBeenCalledWith(['two', 'one']);

    const { rerender } = render(
      h(BaseAccordion, { type: 'single', items: ITEMS, value: 'one', headingLevel: 1 }),
    );
    expect(screen.getAllByRole('button', { name: 'First question' })[1]).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    rerender(h(BaseAccordion, { type: 'single', items: ITEMS, headingLevel: 5 }));
    expect(screen.getAllByRole('button', { name: 'First question' })[0]).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    const { container } = render(
      h(BaseAccordion, {
        type: 'single',
        collapsible: true,
        items: [{ id: 'one', trigger: 'First question', content: 'First answer' }],
      }),
    );
    await expectNoAxeViolations(container);
  });
});
