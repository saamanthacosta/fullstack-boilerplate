import { createElement } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ThemeProvider } from '@/providers/ThemeProvider';
import { ShowcasePage } from '@/showcase/ShowcasePage';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

describe('ShowcasePage', () => {
  it('renders header navigation, hero, sections, and footer', () => {
    render(h(ThemeProvider, null, h(ShowcasePage)));
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
      'href',
      '#main-content',
    );
    expect(screen.getByRole('navigation', { name: 'Page sections' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Boilerplate UI/ })).toHaveAttribute('href', '#top');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('One UI foundation.');
    expect(screen.getByText('Live composition')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to top' })).toHaveAttribute('href', '#top');
  });

  it('handles hero buttons and the mobile section menu', async () => {
    const user = userEvent.setup();
    render(h(ThemeProvider, null, h(ShowcasePage)));
    await user.click(screen.getByRole('button', { name: 'Explore the system' }));
    await user.click(screen.getByRole('button', { name: 'View controls' }));

    await user.click(screen.getByRole('button', { name: 'Open section menu' }));
    await user.click(screen.getByRole('menuitem', { name: 'Foundations' }));
    await user.click(screen.getByRole('button', { name: 'Open section menu' }));
    await user.click(screen.getByRole('menuitem', { name: 'Overlays' }));
  });

  it('has no axe violations', async () => {
    const { container } = render(h(ThemeProvider, null, h(ShowcasePage)));
    await expectNoAxeViolations(container);
  });
});
