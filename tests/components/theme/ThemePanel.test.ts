import { createElement } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ThemePanel } from '@/components/theme/ThemePanel';
import { PALETTE_FAMILIES, PALETTES, PALETTE_STORAGE_KEY } from '@/lib/palettes';
import { ThemeProvider } from '@/providers/ThemeProvider';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

function renderPanel() {
  return render(h(ThemeProvider, null, h(ThemePanel, { className: 'extra' })));
}

describe('ThemePanel', () => {
  it('renders every family and all 24 palette options with Forest selected', () => {
    renderPanel();
    expect(screen.getByRole('radiogroup', { name: 'Color mode' })).toBeInTheDocument();
    for (const family of PALETTE_FAMILIES) {
      expect(screen.getByRole('heading', { level: 3, name: family.label })).toBeInTheDocument();
    }
    const pressed = screen.getByRole('button', { pressed: true });
    expect(screen.getAllByRole('button', { pressed: false }).length + 1).toBe(PALETTES.length);
    expect(pressed).toHaveAccessibleName(/Forest/);
    expect(pressed).toHaveAttribute('data-palette', 'green-forest');
    expect(screen.getByText('Forest · Classic · System')).toBeInTheDocument();
  });

  it('selects a palette and keeps it when switching to dark mode', async () => {
    const user = userEvent.setup();
    renderPanel();
    const blueFamily = screen.getByRole('heading', { level: 3, name: 'Blue' }).closest('section');
    expect(blueFamily).not.toBeNull();
    const cobalt = within(blueFamily!).getByRole('button', { name: /Cobalt/ });
    await user.click(cobalt);
    expect(cobalt).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.dataset.palette).toBe('blue-cobalt');
    expect(window.localStorage.getItem(PALETTE_STORAGE_KEY)).toBe('blue-cobalt');
    expect(screen.getByText('Cobalt · Bold · System')).toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: 'Dark' }));
    expect(document.documentElement).toHaveClass('dark');
    expect(screen.getByText('Cobalt · Bold · Dark')).toBeInTheDocument();
    expect(screen.getByText('Blue / Cobalt')).toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: 'Light' }));
    expect(screen.getByText('Cobalt · Bold · Light')).toBeInTheDocument();
  });

  it('switches across all color families including neutral options', async () => {
    const user = userEvent.setup();
    renderPanel();
    for (const [familyLabel, optionName, id] of [
      ['Red', 'Cherry', 'red-cherry'],
      ['Yellow', 'Honey', 'yellow-honey'],
      ['Orange', 'Tangerine', 'orange-tangerine'],
      ['Pink', 'Magenta', 'pink-magenta'],
      ['Purple', 'Plum', 'purple-plum'],
      ['Black / Grey', 'Onyx', 'neutral-onyx'],
    ] as const) {
      const family = screen
        .getByRole('heading', { level: 3, name: familyLabel })
        .closest('section');
      expect(family).not.toBeNull();
      await user.click(within(family!).getByRole('button', { name: new RegExp(optionName) }));
      expect(document.documentElement.dataset.palette).toBe(id);
    }
  });

  it('has no axe violations', async () => {
    const { container } = renderPanel();
    await expectNoAxeViolations(container);
  });
});
