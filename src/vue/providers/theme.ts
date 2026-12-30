import {
  computed,
  inject,
  provide,
  ref,
  watch,
  type ComputedRef,
  type InjectionKey,
  type Ref,
} from 'vue';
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

export interface ThemeContextValue {
  theme: Ref<Theme>;
  resolvedTheme: ComputedRef<ResolvedTheme>;
  setTheme: (theme: Theme) => void;
  palette: Ref<PaletteId>;
  setPalette: (palette: PaletteId) => void;
  paletteDefinition: ComputedRef<Palette>;
}

export interface ThemeStore extends ThemeContextValue {
  system: Ref<ResolvedTheme>;
}

const THEME_KEY: InjectionKey<ThemeStore> = Symbol('vue-theme');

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

export function createThemeStore(
  defaultTheme: Theme = 'system',
  defaultPalette: PaletteId = DEFAULT_PALETTE_ID,
): ThemeStore {
  const theme = ref<Theme>(storedTheme(defaultTheme));
  const palette = ref<PaletteId>(storedPalette(defaultPalette));
  const system = ref<ResolvedTheme>(systemTheme());
  const resolvedTheme = computed<ResolvedTheme>(() =>
    theme.value === 'system' ? system.value : theme.value,
  );
  const paletteDefinition = computed(() => getPalette(palette.value));

  const setTheme = (next: Theme) => {
    theme.value = next;
  };
  const setPalette = (next: PaletteId) => {
    if (isPaletteId(next)) palette.value = next;
  };

  watch(
    [theme, palette, resolvedTheme],
    () => {
      const root = document.documentElement;
      root.classList.toggle('dark', resolvedTheme.value === 'dark');
      root.dataset.theme = theme.value;
      root.style.colorScheme = resolvedTheme.value;
      root.dataset.palette = palette.value;
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, theme.value);
        window.localStorage.setItem(PALETTE_STORAGE_KEY, palette.value);
      } catch {
        // Persistence is best-effort.
      }
    },
    { immediate: true },
  );

  return { theme, resolvedTheme, setTheme, palette, setPalette, paletteDefinition, system };
}

export function provideTheme(
  defaultTheme: Theme = 'system',
  defaultPalette: PaletteId = DEFAULT_PALETTE_ID,
): ThemeStore {
  const store = createThemeStore(defaultTheme, defaultPalette);
  provide(THEME_KEY, store);
  return store;
}

export function useTheme(): ThemeContextValue {
  const context = inject(THEME_KEY, null);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider.');
  }
  return context;
}

export function listenForSystemTheme(store: ThemeStore): () => void {
  if (typeof window.matchMedia !== 'function') return () => undefined;
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  const onChange = () => {
    store.system.value = mediaQuery.matches ? 'dark' : 'light';
  };
  onChange();
  mediaQuery.addEventListener('change', onChange);
  return () => mediaQuery.removeEventListener('change', onChange);
}
