import { createElement } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { DataSection } from '@/showcase/DataSection';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

describe('DataSection', () => {
  it('sorts table rows by name and updated date and toggles loading', async () => {
    const user = userEvent.setup();
    render(h(DataSection));
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Tables that stay usable when the viewport shrinks',
      }),
    ).toBeInTheDocument();
    const table = screen.getByRole('table', { name: /Example projects/ });
    const firstRowName = () => table.querySelectorAll('tbody tr')[0]?.textContent;
    expect(firstRowName()).toContain('Aurora');

    await user.click(screen.getByRole('button', { name: 'Project' }));
    expect(firstRowName()).toContain('Northstar');
    await user.click(screen.getByRole('button', { name: 'Project' }));
    expect(firstRowName()).toContain('Aurora');

    await user.click(screen.getByRole('button', { name: 'Updated' }));
    expect(firstRowName()).toContain('Northstar');
    await user.click(screen.getByRole('button', { name: 'Updated' }));
    expect(firstRowName()).toContain('Aurora');

    await user.click(screen.getByRole('switch', { name: 'Simulate loading' }));
    expect(screen.getByRole('status')).toHaveTextContent('Loading projects');
    expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true');
    await user.click(screen.getByRole('switch', { name: 'Simulate loading' }));
    expect(screen.getByRole('table')).not.toHaveAttribute('aria-busy');
  });

  it('has no axe violations', async () => {
    const { container } = render(h(DataSection));
    await expectNoAxeViolations(container);
  });
});
