import { createElement, createRef } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { BaseButton } from '@/components/ui/BaseButton';
import { BaseTooltip } from '@/components/ui/BaseTooltip';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

function trigger(label = 'Copy project link') {
  return h(BaseButton, { icon: 'Copy', 'aria-label': label, variant: 'outline' });
}

describe('BaseTooltip', () => {
  it('shows content on hover and focus while preserving trigger name', async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLDivElement>();
    render(
      h(
        BaseTooltip,
        {
          ref,
          content: 'Copy project link',
          delayDuration: 0,
          side: 'bottom',
          align: 'end',
          sideOffset: 8,
        },
        trigger(),
      ),
    );
    const button = screen.getByRole('button', { name: 'Copy project link' });
    await user.hover(button);
    await waitFor(() => expect(screen.getByRole('tooltip')).toHaveTextContent('Copy project link'));
    expect(ref.current).toBe(screen.getByRole('tooltip'));
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());

    await user.unhover(button);
    button.focus();
    await waitFor(() => expect(screen.getByRole('tooltip')).toBeInTheDocument());
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
  });

  it('has no axe violations while open', async () => {
    const user = userEvent.setup();
    const { container } = render(
      h(BaseTooltip, { content: 'Copy project link', delayDuration: 0 }, trigger()),
    );
    await user.hover(screen.getByRole('button', { name: 'Copy project link' }));
    await waitFor(() => expect(screen.getByRole('tooltip')).toBeInTheDocument());
    await expectNoAxeViolations(document.body);
    expect(container).toBeInTheDocument();
  });
});
