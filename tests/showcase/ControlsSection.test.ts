import { createElement } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ControlsSection } from '@/showcase/ControlsSection';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

describe('ControlsSection', () => {
  it('renders buttons, links, forms, selection controls, select, and textarea', () => {
    render(h(ControlsSection));
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Controls with complete states, not just happy paths',
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Primary' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /WCAG contrast guidance/ })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Framework' })).toHaveTextContent('React');
    expect(screen.getByRole('switch', { name: 'Email notifications' })).toBeChecked();
  });

  it('validates the demo form, submits valid values, resets, and shows button loading', async () => {
    const user = userEvent.setup();
    render(h(ControlsSection));

    await user.click(screen.getByRole('button', { name: 'Create account' }));
    expect(screen.getByText('Fix the following fields')).toBeInTheDocument();
    expect(screen.getAllByText('Enter your name.').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Enter your email.').length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: 'Enter your name.' })).toHaveAttribute(
      'href',
      '#demo-name',
    );

    const name = screen.getByRole('textbox', { name: 'Full name' });
    const email = screen.getByRole('textbox', { name: 'Email address' });
    await user.type(name, 'Ada');
    await user.type(email, 'not-an-email');
    await user.click(screen.getByRole('button', { name: 'Create account' }));
    expect(screen.getAllByText('Enter a valid email address.').length).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.queryByText('Fix the following fields')).not.toBeInTheDocument();
    expect(name).toHaveValue('');
    expect(email).toHaveValue('');

    await user.type(name, 'Ada');
    await user.type(email, 'ada@example.com');
    await user.click(screen.getByRole('button', { name: 'Create account' }));
    expect(screen.getByRole('button', { name: 'Create account' })).toHaveAttribute(
      'aria-busy',
      'true',
    );
    expect(name).toHaveValue('Ada');
  });

  it('shows and clears the Save changes loading state', async () => {
    const user = userEvent.setup();
    render(h(ControlsSection));
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(screen.getByRole('button', { name: 'Saving…' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await waitFor(
      () => expect(screen.getByRole('button', { name: 'Save changes' })).toBeInTheDocument(),
      { timeout: 2500 },
    );
  });

  it('handles a failed submit via the form event when fields are invalid', () => {
    render(h(ControlsSection));
    const form = screen.getByRole('button', { name: 'Create account' }).closest('form');
    fireEvent.submit(form!);
    expect(screen.getByText('Fix the following fields')).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    const { container } = render(h(ControlsSection));
    await expectNoAxeViolations(container);
  });
});
