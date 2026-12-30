import { createElement, createRef } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BaseDropdown, type BaseDropdownEntry } from '@/components/ui/BaseDropdown';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

function makeEntries(onSelect: (id: string) => void): BaseDropdownEntry[] {
  return [
    {
      kind: 'group',
      id: 'project',
      label: 'Project',
      items: [
        {
          id: 'open',
          label: 'Open project',
          icon: 'ExternalLink',
          onSelect: () => onSelect('open'),
        },
        {
          id: 'pin',
          label: 'Pin to sidebar',
          icon: 'Layers',
          selected: true,
          onSelect: () => onSelect('pin'),
        },
        { id: 'disabled', label: 'Archived', disabled: true, onSelect: () => onSelect('disabled') },
      ],
    },
    { kind: 'separator', id: 'separator' },
    {
      id: 'delete',
      label: 'Delete project',
      icon: 'Trash2',
      destructive: true,
      onSelect: () => onSelect('delete'),
    },
  ];
}

describe('BaseDropdown', () => {
  it('opens, renders groups/items, activates an item, and forwards refs', async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLButtonElement>();
    const onSelect = vi.fn();
    render(
      h(BaseDropdown, {
        ref,
        entries: makeEntries(onSelect),
        triggerLabel: 'Project actions',
        triggerIcon: 'SlidersHorizontal',
        triggerVariant: 'outline',
        triggerClassName: 'trigger',
        className: 'menu',
      }),
    );
    const trigger = screen.getByRole('button', { name: 'Project actions' });
    expect(ref.current).toBe(trigger);
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    await user.click(trigger);
    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(screen.getByText('Project')).toBeInTheDocument();
    expect(screen.getByRole('menuitemcheckbox', { name: 'Pin to sidebar' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    await user.click(screen.getByRole('menuitem', { name: 'Open project' }));
    expect(onSelect).toHaveBeenCalledWith('open');
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
  });

  it('does not activate disabled items and closes on Escape with focus restored', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(h(BaseDropdown, { entries: makeEntries(onSelect), triggerLabel: 'Project actions' }));
    const trigger = screen.getByRole('button', { name: 'Project actions' });
    await user.click(trigger);
    await user.click(screen.getByRole('menuitem', { name: 'Archived' }));
    expect(onSelect).not.toHaveBeenCalled();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it('supports triggerContent, controlled open state, custom alignment, and modal=false', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { rerender } = render(
      h(BaseDropdown, {
        entries: makeEntries(vi.fn()),
        triggerLabel: 'Actions',
        triggerContent: h('span', null, 'More'),
        open: false,
        onOpenChange,
        modal: false,
        align: 'end',
        sideOffset: 8,
      }),
    );
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Actions' }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();

    rerender(
      h(BaseDropdown, {
        entries: makeEntries(vi.fn()),
        triggerLabel: 'Actions',
        open: true,
        onOpenChange,
        modal: false,
        align: 'center',
      }),
    );
    expect(screen.getByRole('menu')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('moves focus out of the menu on Tab', async () => {
    const user = userEvent.setup();
    render(
      h(
        'div',
        null,
        h(BaseDropdown, { entries: makeEntries(vi.fn()), triggerLabel: 'Project actions' }),
        h('button', { type: 'button' }, 'After'),
      ),
    );
    await user.click(screen.getByRole('button', { name: 'Project actions' }));
    expect(screen.getByRole('menu')).toBeInTheDocument();
    await user.tab();
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
  });

  it('has no axe violations while open', async () => {
    const user = userEvent.setup();
    render(h(BaseDropdown, { entries: makeEntries(vi.fn()), triggerLabel: 'Project actions' }));
    await user.click(screen.getByRole('button', { name: 'Project actions' }));
    await expectNoAxeViolations(document.body);
  });
});
