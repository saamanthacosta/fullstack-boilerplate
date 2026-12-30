import { createElement } from 'react';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { PALETTE_STORAGE_KEY, type PaletteId } from '@/lib/palettes';
import { THEME_STORAGE_KEY, ThemeProvider, useTheme, type Theme } from '@/providers/ThemeProvider';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;

function ThemeProbe() {
  const { theme, resolvedTheme, setTheme, palette, setPalette, paletteDefinition } = useTheme();
  return h(
    'div',
    null,
    h('span', { 'data-testid': 'theme' }, theme),
    h('span', { 'data-testid': 'resolved' }, resolvedTheme),
    h('span', { 'data-testid': 'palette' }, palette),
    h('span', { 'data-testid': 'palette-name' }, paletteDefinition.name),
    h('button', { type: 'button', onClick: () => setTheme('dark') }, 'Dark'),
    h('button', { type: 'button', onClick: () => setTheme('light') }, 'Light'),
    h('button', { type: 'button', onClick: () => setTheme('system') }, 'System'),
    h('button', { type: 'button', onClick: () => setPalette('blue-cobalt') }, 'Cobalt'),
    h('button', { type: 'button', onClick: () => setPalette('neutral-onyx') }, 'Onyx'),
    h(
      'button',
      {
        type: 'button',
        onClick: () => setPalette('not-a-real-palette' as PaletteId),
      },
      'Invalid palette',
    ),
  );
}

function renderProvider(props: { defaultTheme?: Theme; defaultPalette?: PaletteId } = {}) {
  return render(h(ThemeProvider, props, h(ThemeProbe)));
}

describe('ThemeProvider', () => {
  it('applies and persists explicit modes', async () => {
    const user = userEvent.setup();
    renderProvider();
    expect(screen.getByTestId('theme')).toHaveTextContent('system');
    expect(document.documentElement).not.toHaveClass('dark');
    expect(document.documentElement.dataset.theme).toBe('system');

    await user.click(screen.getByRole('button', { name: 'Dark' }));
    expect(screen.getByTestId('resolved')).toHaveTextContent('dark');
    expect(document.documentElement).toHaveClass('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(document.documentElement.style.colorScheme).toBe('dark');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    await user.click(screen.getByRole('button', { name: 'Light' }));
    expect(document.documentElement).not.toHaveClass('dark');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  it('applies and persists the default green-forest palette', () => {
    renderProvider();
    expect(screen.getByTestId('palette')).toHaveTextContent('green-forest');
    expect(screen.getByTestId('palette-name')).toHaveTextContent('Forest');
    expect(document.documentElement.dataset.palette).toBe('green-forest');
    expect(window.localStorage.getItem(PALETTE_STORAGE_KEY)).toBe('green-forest');
  });

  it('switches palette independently from light/dark mode and ignores invalid ids', async () => {
    const user = userEvent.setup();
    renderProvider();
    await user.click(screen.getByRole('button', { name: 'Cobalt' }));
    expect(document.documentElement.dataset.palette).toBe('blue-cobalt');
    expect(window.localStorage.getItem(PALETTE_STORAGE_KEY)).toBe('blue-cobalt');

    await user.click(screen.getByRole('button', { name: 'Dark' }));
    expect(document.documentElement).toHaveClass('dark');
    expect(document.documentElement.dataset.palette).toBe('blue-cobalt');

    await user.click(screen.getByRole('button', { name: 'Onyx' }));
    expect(document.documentElement.dataset.palette).toBe('neutral-onyx');
    expect(document.documentElement).toHaveClass('dark');

    await user.click(screen.getByRole('button', { name: 'Invalid palette' }));
    expect(document.documentElement.dataset.palette).toBe('neutral-onyx');
  });

  it('restores stored mode and palette on mount and handles unknown stored values', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    window.localStorage.setItem(PALETTE_STORAGE_KEY, 'red-cherry');
    const { unmount } = renderProvider();
    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
    expect(document.documentElement).toHaveClass('dark');
    expect(screen.getByTestId('palette')).toHaveTextContent('red-cherry');
    expect(document.documentElement.dataset.palette).toBe('red-cherry');
    unmount();

    window.localStorage.setItem(THEME_STORAGE_KEY, 'sepia');
    window.localStorage.setItem(PALETTE_STORAGE_KEY, 'not-a-palette');
    renderProvider();
    expect(screen.getByTestId('theme')).toHaveTextContent('system');
    expect(document.documentElement.dataset.palette).toBe('green-forest');
  });

  it('supports custom defaults and survives unavailable localStorage', () => {
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    renderProvider({ defaultTheme: 'dark', defaultPalette: 'purple-plum' });
    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
    expect(screen.getByTestId('palette')).toHaveTextContent('purple-plum');
    expect(document.documentElement).toHaveClass('dark');
    getItem.mockRestore();
    setItem.mockRestore();
  });

  it('follows operating-system color-scheme changes', () => {
    let listener: ((event: MediaQueryListEvent) => void) | undefined;
    let matches = false;
    const original = window.matchMedia;
    window.matchMedia = vi.fn((query: string) => ({
      get matches() {
        return matches;
      },
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn((_event: string, next: (event: MediaQueryListEvent) => void) => {
        listener = next;
      }),
      removeEventListener: vi.fn(),
      dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia;

    renderProvider();
    expect(document.documentElement).not.toHaveClass('dark');
    act(() => {
      matches = true;
      listener?.({ matches: true } as MediaQueryListEvent);
    });
    expect(document.documentElement).toHaveClass('dark');
    expect(screen.getByTestId('resolved')).toHaveTextContent('dark');
    window.matchMedia = original;
  });

  it('falls back safely when matchMedia is unavailable or prefers dark', () => {
    const original = window.matchMedia;
    window.matchMedia = undefined as unknown as typeof window.matchMedia;
    const first = renderProvider();
    expect(screen.getByTestId('resolved')).toHaveTextContent('light');
    first.unmount();

    window.matchMedia = vi.fn((query: string) => ({
      matches: true,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia;
    renderProvider();
    expect(screen.getByTestId('resolved')).toHaveTextContent('dark');
    expect(document.documentElement).toHaveClass('dark');
    window.matchMedia = original;
  });

  it('throws when useTheme is called outside the provider', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(h(ThemeProbe))).toThrow('useTheme must be used within a ThemeProvider.');
    consoleError.mockRestore();
  });

  it('has no axe violations', async () => {
    const { container } = renderProvider();
    await expectNoAxeViolations(container);
  });
});
