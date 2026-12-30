import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  DEFAULT_PALETTE_ID,
  PALETTE_STORAGE_KEY,
  getPalette,
  isPaletteId,
  type Palette,
  type PaletteId,
} from '@/lib/palettes';

export type Theme = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'ui-theme';

interface ThemeContextValue {
  /** The user's mode preference, including `system`. */
  theme: Theme;
  /** The mode actually applied to the document. */
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: Theme) => void;
  /** The selected color palette (independent from light/dark mode). */
  palette: PaletteId;
  setPalette: (palette: PaletteId) => void;
  /** Metadata for the selected palette (name, family, variant, description). */
  paletteDefinition: Palette;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function systemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function storedTheme(fallback: Theme): Theme {
  if (typeof window === 'undefined') return fallback;
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return value === 'light' || value === 'dark' || value === 'system' ? value : fallback;
  } catch {
    return fallback;
  }
}

function storedPalette(fallback: PaletteId): PaletteId {
  if (typeof window === 'undefined') return fallback;
  try {
    const value = window.localStorage.getItem(PALETTE_STORAGE_KEY);
    return isPaletteId(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

export function ThemeProvider({
  children,
  defaultTheme = 'system',
  defaultPalette = DEFAULT_PALETTE_ID,
}: {
  children: ReactNode;
  defaultTheme?: Theme;
  defaultPalette?: PaletteId;
}) {
  const [theme, setThemeState] = useState<Theme>(() => storedTheme(defaultTheme));
  const [palette, setPaletteState] = useState<PaletteId>(() => storedPalette(defaultPalette));
  const [system, setSystem] = useState<ResolvedTheme>(() => systemTheme());
  const resolvedTheme: ResolvedTheme = theme === 'system' ? system : theme;

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setSystem(mediaQuery.matches ? 'dark' : 'light');
    mediaQuery.addEventListener('change', onChange);
    return () => mediaQuery.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', resolvedTheme === 'dark');
    root.dataset.theme = theme;
    root.style.colorScheme = resolvedTheme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Persistence is best-effort; theming still works for this session.
    }
  }, [theme, resolvedTheme]);

  useEffect(() => {
    document.documentElement.dataset.palette = palette;
    try {
      window.localStorage.setItem(PALETTE_STORAGE_KEY, palette);
    } catch {
      // Persistence is best-effort.
    }
  }, [palette]);

  const setTheme = useCallback((next: Theme) => setThemeState(next), []);
  const setPalette = useCallback((next: PaletteId) => {
    if (isPaletteId(next)) setPaletteState(next);
  }, []);

  const paletteDefinition = useMemo(() => getPalette(palette), [palette]);
  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme, palette, setPalette, paletteDefinition }),
    [theme, resolvedTheme, setTheme, palette, setPalette, paletteDefinition],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider.');
  }
  return context;
}
