import { createElement, createRef } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BaseButton } from '@/components/ui/BaseButton';
import { BaseForm } from '@/components/ui/BaseForm';
import { BaseInput } from '@/components/ui/BaseInput';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

describe('BaseForm', () => {
  it('focuses the error summary after a failed submit and links errors to fields', async () => {
    const ref = createRef<HTMLFormElement>();
    render(
      h(
        BaseForm,
        {
          ref,
          errors: [{ fieldId: 'name', message: 'Enter your name.' }],
          errorSummaryTitle: 'Fix the following fields',
          submitLabel: 'Save',
          actions: h(BaseButton, { type: 'button', variant: 'ghost' }, 'Cancel'),
          submitVariant: 'secondary',
          submitClassName: 'submit',
          className: 'form',
        },
        h(BaseInput, { id: 'name', label: 'Name' }),
      ),
    );
    const form = screen.getByRole('button', { name: 'Save' }).closest('form');
    expect(form).toBe(ref.current);
    expect(form).toHaveAttribute('novalidate');
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
    fireEvent.submit(form!);
    const summary = screen.getByText('Fix the following fields').closest('div[tabindex="-1"]');
    await waitFor(() => expect(summary).toHaveFocus());
    expect(screen.getByRole('link', { name: 'Enter your name.' })).toHaveAttribute('href', '#name');
  });

  it('calls onSubmit and blocks submission while loading or disabled', async () => {
    const onSubmit = vi.fn();
    const { rerender } = render(
      h(BaseForm, { errorSummaryTitle: 'Errors', submitLabel: 'Submit', onSubmit }),
    );
    await userEvent.setup().click(screen.getByRole('button', { name: 'Submit' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);

    rerender(
      h(BaseForm, {
        errorSummaryTitle: 'Errors',
        submitLabel: 'Submit',
        onSubmit,
        loading: true,
      }),
    );
    expect(document.querySelector('form')).toHaveAttribute('aria-busy', 'true');
    await userEvent.setup().click(screen.getByRole('button', { name: 'Submit' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);

    rerender(
      h(BaseForm, { errorSummaryTitle: 'Errors', submitLabel: 'Submit', onSubmit, disabled: true }),
    );
    expect(document.querySelector('form')).toHaveAttribute('aria-disabled', 'true');
    await userEvent.setup().click(screen.getByRole('button', { name: 'Submit' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('has no axe violations', async () => {
    const { container } = render(
      h(
        BaseForm,
        {
          errors: [{ fieldId: 'email', message: 'Enter a valid email.' }],
          errorSummaryTitle: 'Fix the following fields',
          submitLabel: 'Save',
        },
        h(BaseInput, { id: 'email', label: 'Email', error: 'Enter a valid email.' }),
      ),
    );
    await expectNoAxeViolations(container);
  });
});
