import { createElement } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { OverlaysSection } from '@/showcase/OverlaysSection';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

describe('OverlaysSection', () => {
  it('opens and closes the responsive modal from both triggers', async () => {
    const user = userEvent.setup();
    window.innerWidth = 800;
    render(h(OverlaysSection));
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'One modal for every viewport, menus and disclosures that behave',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Mobile / tablet drawer')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Open responsive modal' }));
    expect(screen.getByRole('dialog', { name: 'Create a new project' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Try the form inside' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Create project' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('runs dropdown actions including pin toggling and disabled items', async () => {
    const user = userEvent.setup();
    render(h(OverlaysSection));
    const trigger = screen.getByRole('button', { name: 'Project actions' });
    await user.click(trigger);
    await user.click(screen.getByRole('menuitem', { name: 'Open project' }));
    expect(screen.getByText('Opened project')).toBeInTheDocument();

    await user.click(trigger);
    await user.click(screen.getByRole('menuitem', { name: 'Duplicate project' }));
    expect(screen.getByText('Duplicated project')).toBeInTheDocument();

    await user.click(trigger);
    await user.click(screen.getByRole('menuitemcheckbox', { name: 'Pin to sidebar' }));
    expect(screen.getByText('Unpinned project')).toBeInTheDocument();

    await user.click(trigger);
    await user.click(screen.getByRole('menuitemcheckbox', { name: 'Pin to sidebar' }));
    expect(screen.getByText('Pinned project')).toBeInTheDocument();
    await user.keyboard('{Escape}');

    await user.click(trigger);
    fireEvent.click(screen.getByRole('menuitem', { name: 'Archived projects' }));
    expect(screen.getByText('Pinned project')).toBeInTheDocument();
    await user.keyboard('{Escape}');

    await user.click(trigger);
    await user.click(screen.getByRole('menuitem', { name: 'Delete project' }));
    expect(screen.getByText('Delete requested')).toBeInTheDocument();
  });

  it('switches to desktop dialog at lg and renders tabs and accordion', async () => {
    const user = userEvent.setup();
    window.innerWidth = 1280;
    render(h(OverlaysSection));
    expect(screen.getByText('Desktop dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Accessibility' }));
    expect(screen.getByText('Semantics come from the primitive')).toBeInTheDocument();
    const first = screen.getByRole('button', { name: 'How do breakpoints stay in sync?' });
    await user.click(first);
    expect(first).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() =>
      expect(
        screen.getByText('What stops a project from drifting off-palette?'),
      ).toBeInTheDocument(),
    );
    act(() => {
      window.innerWidth = 1024;
      window.dispatchEvent(new Event('resize'));
    });
  });

  it('has no axe violations', async () => {
    const { container } = render(h(OverlaysSection));
    await expectNoAxeViolations(container);
  });
});
