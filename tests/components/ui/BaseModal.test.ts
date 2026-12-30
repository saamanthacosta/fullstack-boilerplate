import { createElement, useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BaseButton } from '@/components/ui/BaseButton';
import { BaseModal } from '@/components/ui/BaseModal';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

describe('BaseModal', () => {
  it('renders nothing while closed and exposes an accessible animated dialog when open', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { rerender } = render(
      h(
        BaseModal,
        { open: false, onOpenChange, title: 'Create project', closeLabel: 'Close' },
        'Body',
      ),
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    rerender(
      h(
        BaseModal,
        {
          open: true,
          onOpenChange,
          title: 'Create project',
          description: 'Fill in the details.',
          closeLabel: 'Close dialog',
          footer: h(BaseButton, null, 'Save'),
          size: 'lg',
          className: 'content',
          headerClassName: 'header',
          bodyClassName: 'body',
          footerClassName: 'footer',
        },
        h('p', null, 'Modal body'),
      ),
    );
    const dialog = screen.getByRole('dialog', { name: 'Create project' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('data-state', 'open');
    expect(dialog).toHaveClass('modal-content');
    expect(dialog.className).toContain('content');
    expect(dialog).toHaveAccessibleDescription('Fill in the details.');
    expect(screen.getByText('Modal body')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
    expect(document.querySelector('.modal-overlay')).toHaveAttribute('data-state', 'open');

    await user.click(screen.getByRole('button', { name: 'Close dialog' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('closes on Escape and blocks closing while loading', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { rerender } = render(
      h(BaseModal, { open: true, onOpenChange, title: 'Dialog', closeLabel: 'Close' }, 'Body'),
    );
    await user.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenCalledWith(false);

    onOpenChange.mockClear();
    rerender(
      h(
        BaseModal,
        {
          open: true,
          loading: true,
          loadingLabel: 'Saving changes',
          onOpenChange,
          title: 'Dialog',
          closeLabel: 'Close',
          size: 'sm',
          header: h('span', null, 'Extra header'),
        },
        'Body',
      ),
    );
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('dialog').className).toContain('lg:max-w-md');
    expect(screen.getByText('Extra header')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Saving changes');
    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('restores focus to the opener after closing', async () => {
    const user = userEvent.setup();
    function Harness() {
      const [open, setOpen] = useState(false);
      return h(
        'div',
        null,
        h('button', { type: 'button', onClick: () => setOpen(true) }, 'Open modal'),
        h(
          BaseModal,
          { open, onOpenChange: setOpen, title: 'Dialog', closeLabel: 'Close dialog' },
          'Content',
        ),
      );
    }
    render(h(Harness));
    const opener = screen.getByRole('button', { name: 'Open modal' });
    await user.click(opener);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Close dialog' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(opener).toHaveFocus();

    await user.click(opener);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(opener).toHaveFocus();
  });

  it('blocks outside pointer interactions while loading', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      h(
        BaseModal,
        {
          open: true,
          loading: true,
          loadingLabel: 'Saving',
          onOpenChange,
          title: 'Dialog',
          closeLabel: 'Close',
        },
        'Body',
      ),
    );
    const overlay = document.querySelector('.modal-overlay')!;
    await user.click(overlay);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('closes when the overlay is clicked and when the opener is gone', async () => {
    const user = userEvent.setup();
    function Harness() {
      const [open, setOpen] = useState(true);
      return h(
        BaseModal,
        { open, onOpenChange: setOpen, title: 'Dialog', closeLabel: 'Close' },
        'Body',
      );
    }
    const { unmount } = render(h(Harness));
    await user.click(document.querySelector('.modal-overlay')!);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    unmount();

    function DetachedHarness() {
      const [open, setOpen] = useState(true);
      const [showOpener, setShowOpener] = useState(true);
      return h(
        'div',
        null,
        showOpener
          ? h('button', { type: 'button', onClick: () => setShowOpener(false) }, 'Opener')
          : null,
        h('button', { type: 'button', onClick: () => setOpen(false) }, 'Close external'),
        h(
          BaseModal,
          { open, onOpenChange: setOpen, title: 'Detached', closeLabel: 'Close' },
          'Body',
        ),
      );
    }
    render(h(DetachedHarness));
    fireEvent.click(screen.getByText('Opener'));
    fireEvent.click(screen.getByText('Close external'));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('renders a dialog without footer/description and has no axe violations', async () => {
    render(
      h(
        BaseModal,
        { open: true, onOpenChange: vi.fn(), title: 'Create project', closeLabel: 'Close dialog' },
        h('p', null, 'Body content'),
      ),
    );
    await expectNoAxeViolations(document.body);
  });
});
