import { createElement, createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BaseTab } from '@/components/ui/BaseTab';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

const TABS = [
  { value: 'overview', label: 'Overview', icon: 'Layers' as const, content: 'Overview panel' },
  { value: 'settings', label: 'Settings', content: 'Settings panel' },
  { value: 'disabled', label: 'Disabled', disabled: true, content: 'Disabled panel' },
];

describe('BaseTab', () => {
  it('switches panels with click and arrow keys', async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLDivElement>();
    render(
      h(BaseTab, {
        ref,
        'aria-label': 'Project details',
        tabs: TABS,
        className: 'tabs',
        listClassName: 'list',
        triggerClassName: 'trigger',
        panelClassName: 'panel',
      }) as never,
    );
    expect(ref.current).toBe(screen.getByRole('tablist').parentElement);
    const overview = screen.getByRole('tab', { name: 'Overview' });
    expect(overview).toHaveAttribute('aria-selected', 'true');
    expect(overview.querySelector('svg')).not.toBeNull();
    expect(screen.getByRole('tab', { name: 'Disabled' })).toBeDisabled();
    expect(screen.getByText('Overview panel')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Settings' }));
    expect(screen.getByText('Settings panel')).toBeInTheDocument();
    overview.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Settings' })).toHaveFocus();
  });

  it('supports vertical orientation, aria-labelledby, and controlled values', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      h(
        'div',
        null,
        h('span', { id: 'tabs-label' }, 'Details'),
        h(BaseTab, {
          'aria-labelledby': 'tabs-label',
          tabs: TABS,
          orientation: 'vertical',
          activationMode: 'manual',
          value: 'overview',
          onValueChange,
        }),
      ),
    );
    expect(screen.getByRole('tablist', { name: 'Details' })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Settings' }));
    expect(onValueChange).toHaveBeenCalledWith('settings');
    expect(screen.getByText('Overview panel')).toBeInTheDocument();
  });

  it('picks the first enabled tab when no defaultValue is supplied', () => {
    render(
      h(BaseTab, {
        'aria-label': 'Only tabs',
        tabs: [
          { value: 'a', label: 'A', content: 'A panel' },
          { value: 'b', label: 'B', content: 'B panel' },
        ],
      }),
    );
    expect(screen.getByRole('tab', { name: 'A' })).toHaveAttribute('aria-selected', 'true');
  });

  it('has no axe violations', async () => {
    const { container } = render(h(BaseTab, { 'aria-label': 'Project details', tabs: TABS }));
    await expectNoAxeViolations(container);
  });
});
