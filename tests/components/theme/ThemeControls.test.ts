import { createElement } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ColorModeMenu, ColorPaletteMenu, ThemeControls } from '@/components/theme/ThemeControls';
import { ThemeProvider } from '@/providers/ThemeProvider';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

function renderControls(node = h(ThemeControls)) {
  return render(h(ThemeProvider, null, node));
}

describe('ThemeControls', () => {
  it('changes color mode through ColorModeMenu', async () => {
    const user = userEvent.setup();
    renderControls(h(ColorModeMenu));
    await user.click(screen.getByRole('button', { name: 'Color mode: system' }));
    expect(screen.getByRole('menu')).toBeInTheDocument();
    await user.click(screen.getByRole('menuitemcheckbox', { name: 'Dark' }));
    expect(document.documentElement).toHaveClass('dark');
    expect(screen.getByRole('button', { name: 'Color mode: dark' })).toBeInTheDocument();
  });

  it('changes palette through ColorPaletteMenu and exposes all 24 options', async () => {
    const user = userEvent.setup();
    renderControls(h(ColorPaletteMenu));
    await user.click(
      screen.getByRole('button', { name: /Color palette: Forest \(Green, Classic\)/ }),
    );
    expect(screen.getAllByRole('menuitemcheckbox')).toHaveLength(24);
    await user.click(screen.getByRole('menuitemcheckbox', { name: 'Cobalt — Bold' }));
    expect(document.documentElement.dataset.palette).toBe('blue-cobalt');
    expect(
      screen.getByRole('button', { name: /Color palette: Cobalt \(Blue, Bold\)/ }),
    ).toBeInTheDocument();
  });

  it('renders desktop menus and the combined mobile menu', async () => {
    const user = userEvent.setup();
    renderControls();
    const combined = screen.getByRole('button', { name: /Theme: Forest, system mode/ });
    await user.click(combined);
    const menu = screen.getByRole('menu');
    await user.click(within(menu).getByRole('menuitemcheckbox', { name: 'Dark' }));
    expect(document.documentElement).toHaveClass('dark');
    expect(screen.getByRole('button', { name: 'Color mode: dark' })).toBeInTheDocument();
    expect(combined).toHaveTextContent('Theme');
  });

  it('has no axe violations', async () => {
    const user = userEvent.setup();
    const { container } = renderControls(h(ColorPaletteMenu));
    await user.click(screen.getByRole('button', { name: /Color palette:/ }));
    await expectNoAxeViolations(document.body);
    expect(container).toBeInTheDocument();
  });
});
