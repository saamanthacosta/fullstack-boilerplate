import { createElement, createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BaseButton } from '@/components/ui/BaseButton';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

describe('BaseButton', () => {
  it('renders variants, text sizes, and leading/trailing icons', () => {
    const { rerender } = render(
      h(
        BaseButton,
        { variant: 'secondary', size: 'lg', leadingIcon: 'Plus', trailingIcon: 'ArrowRight' },
        'Add project',
      ),
    );
    const button = screen.getByRole('button', { name: 'Add project' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button.className).toContain('bg-secondary');
    expect(button.querySelectorAll('svg')).toHaveLength(2);

    rerender(h(BaseButton, { variant: 'destructive' }, 'Delete'));
    expect(screen.getByRole('button', { name: 'Delete' }).className).toContain('bg-destructive');
    rerender(h(BaseButton, { variant: 'outline', size: 'sm' }, 'Outline'));
    expect(screen.getByRole('button', { name: 'Outline' }).className).toContain('bg-background');
    rerender(h(BaseButton, { variant: 'ghost', size: 'md' }, 'Ghost'));
    expect(screen.getByRole('button', { name: 'Ghost' }).className).toContain('bg-transparent');
    rerender(h(BaseButton, { size: 'sm' }, 'Small'));
    expect(screen.getByRole('button', { name: 'Small' }).className).toContain('min-h-9');
  });

  it('supports icon-only buttons with accessible names and refs', () => {
    const ref = createRef<HTMLButtonElement>();
    const { rerender } = render(
      h(BaseButton, { ref, icon: 'X', 'aria-label': 'Close dialog', size: 'touch' }),
    );
    const button = screen.getByRole('button', { name: 'Close dialog' });
    expect(ref.current).toBe(button);
    expect(button.className).toContain('size-11');
    expect(button.querySelector('svg')).not.toBeNull();

    rerender(h(BaseButton, { icon: 'X', 'aria-label': 'Close', size: 'compact' }));
    expect(screen.getByRole('button', { name: 'Close' }).className).toContain('size-9');
    rerender(h(BaseButton, { icon: 'X', 'aria-label': 'Close' }));
    expect(screen.getByRole('button', { name: 'Close' }).className).toContain('size-9');
  });

  it('calls onClick and respects type, disabled, and aria overrides', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(h(BaseButton, { type: 'submit', onClick }, 'Save'));
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('type', 'submit');
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      h(
        BaseButton,
        {
          disabled: true,
          onClick,
          'aria-disabled': false,
          'aria-busy': false,
        },
        'Save',
      ),
    );
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('suppresses activation, keeps focus, and shows a loader while loading', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const parentClick = vi.fn();
    const { rerender } = render(
      h(
        'div',
        { onClick: parentClick },
        h(BaseButton, { loading: true, leadingIcon: 'Plus', onClick, size: 'lg' }, 'Saving'),
      ),
    );
    const button = screen.getByRole('button', { name: 'Saving' });
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).not.toBeDisabled();
    expect(button.querySelector('.animate-spin')).not.toBeNull();
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(parentClick).not.toHaveBeenCalled();
    expect(button).toHaveFocus();

    rerender(
      h(BaseButton, { loading: true, icon: 'X', 'aria-label': 'Close', size: 'touch', onClick }),
    );
    expect(
      screen.getByRole('button', { name: 'Close' }).querySelector('.animate-spin'),
    ).not.toBeNull();
    rerender(
      h(BaseButton, { loading: true, icon: 'X', 'aria-label': 'Close', size: 'compact', onClick }),
    );
    expect(
      screen.getByRole('button', { name: 'Close' }).querySelector('.animate-spin'),
    ).not.toBeNull();
    rerender(h(BaseButton, { loading: true, onClick }, 'Loading'));
    expect(
      screen.getByRole('button', { name: 'Loading' }).querySelector('.animate-spin'),
    ).not.toBeNull();
  });

  it('supports aria-labelledby text buttons', () => {
    render(
      h(
        'div',
        null,
        h('span', { id: 'label' }, 'Labelled'),
        h(BaseButton, { 'aria-labelledby': 'label' }, 'Ignore'),
      ),
    );
    expect(screen.getByRole('button', { name: 'Labelled' })).toBeInTheDocument();
  });

  it('has no axe violations across states', async () => {
    const { container, rerender } = render(h(BaseButton, null, 'Default'));
    await expectNoAxeViolations(container);
    rerender(h(BaseButton, { disabled: true }, 'Disabled'));
    await expectNoAxeViolations(container);
    rerender(h(BaseButton, { loading: true }, 'Saving'));
    await expectNoAxeViolations(container);
    rerender(h(BaseButton, { icon: 'X', 'aria-label': 'Close' }));
    await expectNoAxeViolations(container);
  });
});
