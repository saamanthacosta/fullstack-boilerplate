#!/usr/bin/env node
/**
 * Guard the UI composition rules that keep every screen consistent:
 *
 * 1. Required base components exist in `src/components/ui/` and are exported
 *    from its barrel (`index.ts`).
 * 2. No hardcoded hex colors outside `src/styles/theme.css`.
 * 3. No Tailwind palette utilities (bg-white, text-slate-700, ...) — only
 *    semantic tokens such as bg-surface or text-foreground.
 * 4. No direct `lucide-react` imports outside `src/components/ui/icons.ts`.
 * 5. The theme-options layer (palettes catalog, provider, controls, panel)
 *    stays present so new projects inherit light/dark + color themes.
 *
 * Usage:
 *   node scripts/check-patterns.mjs          # fail on any violation
 *   node scripts/check-patterns.mjs --list   # inventory only
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SRC = join(ROOT, 'src');
const UI_DIR = join(SRC, 'components/ui');
const VUE_DIR = join(SRC, 'vue');
const VUE_UI_DIR = join(VUE_DIR, 'components/ui');
const TESTS_DIR = join(ROOT, 'tests');
const THEME_FILE = join(SRC, 'styles/theme.css');
const ICONS_FILE = join(UI_DIR, 'icons.ts');
const VUE_ICONS_FILE = join(VUE_UI_DIR, 'icons.ts');

const listOnly = new Set(process.argv.slice(2)).has('--list');

const REQUIRED_THEME_FILES = [
  'src/lib/palettes.ts',
  'src/providers/ThemeProvider.tsx',
  'src/components/theme/ThemeControls.tsx',
  'src/components/theme/ThemePanel.tsx',
  'src/components/theme/index.ts',
];

const REQUIRED_VUE_FILES = [
  'vue.html',
  'src/vue/main.ts',
  'src/vue/App.vue',
  'src/vue/providers/theme.ts',
  'src/vue/providers/ThemeProvider.vue',
  'src/vue/components/theme/ThemeControls.vue',
  'src/vue/components/theme/ThemePanel.vue',
  'src/vue/components/theme/index.ts',
  'src/vue/components/ui/icons.ts',
  'src/vue/components/ui/field.ts',
  'src/vue/components/ui/index.ts',
];

const REQUIRED_COMPONENTS = [
  'BaseTypography',
  'BaseDropdown',
  'BaseSelect',
  'BaseInput',
  'BaseTextarea',
  'BaseButton',
  'BaseLink',
  'BaseIcon',
  'BaseCard',
  'BaseContainer',
  'BaseSwitch',
  'BaseCheckbox',
  'BaseRadioGroup',
  'BaseImage',
  'BaseModal',
  'BaseBadge',
  'BaseAlert',
  'BaseForm',
  'BaseLoader',
  'BaseSkeleton',
  'BaseSeparator',
  'BaseTab',
  'BaseAccordion',
  'BaseTooltip',
  'BaseTable',
];

function collectFiles(dir, extensions) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...collectFiles(full, extensions));
    else if (entry.isFile() && extensions.some((ext) => entry.name.endsWith(ext))) files.push(full);
  }
  return files.sort();
}

function lineOf(content, index) {
  return content.slice(0, index).split('\n').length;
}

const HEX_COLOR =
  /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})(?![0-9a-fA-F])/g;
const PALETTE_UTILITY =
  /\b(?:bg|text|border|ring|outline|fill|stroke|from|via|to|decoration|shadow|divide|accent|caret)-(?:white|black|(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3})\b/g;
const LUCIDE_IMPORT = /from\s+['"]lucide-react['"]/g;
const LUCIDE_VUE_IMPORT = /from\s+['"]@lucide\/vue['"]/g;

const violations = [];
const hasReact = existsSync(join(UI_DIR, 'index.ts'));
const hasVue = existsSync(VUE_DIR);
const indexSource = hasReact ? readFileSync(join(UI_DIR, 'index.ts'), 'utf8') : '';
const vueIndexSource = existsSync(join(VUE_UI_DIR, 'index.ts'))
  ? readFileSync(join(VUE_UI_DIR, 'index.ts'), 'utf8')
  : '';

// 1. Required components (only for the frameworks present in this project).
for (const name of REQUIRED_COMPONENTS) {
  if (hasReact) {
    if (!existsSync(join(UI_DIR, `${name}.tsx`))) {
      violations.push(`missing base component: src/components/ui/${name}.tsx`);
    }
    if (!indexSource.includes(`'./${name}'`)) {
      violations.push(`base component not exported from src/components/ui/index.ts: ${name}`);
    }
  }
  if (hasVue) {
    if (!existsSync(join(VUE_UI_DIR, `${name}.vue`))) {
      violations.push(`missing Vue base component: src/vue/components/ui/${name}.vue`);
    }
    if (!vueIndexSource.includes(`'./${name}.vue'`)) {
      violations.push(
        `Vue base component not exported from src/vue/components/ui/index.ts: ${name}`,
      );
    }
  }
}

// 5. Theme-options + Vue starter files for the frameworks present.
const requiredFrameworkFiles = [
  ...(hasReact ? REQUIRED_THEME_FILES : ['src/lib/palettes.ts']),
  ...(hasVue
    ? REQUIRED_VUE_FILES.map((file) => (file === 'vue.html' && !hasReact ? 'index.html' : file))
    : []),
];
for (const rel of requiredFrameworkFiles) {
  if (!existsSync(join(ROOT, rel))) {
    violations.push(`missing required file: ${rel}`);
  }
}

// 2-4. Source scans.
const files = collectFiles(SRC, ['.ts', '.tsx', '.vue', '.css']);
for (const file of files) {
  const rel = relative(ROOT, file).split('\\').join('/');
  const content = readFileSync(file, 'utf8');

  if (file !== THEME_FILE) {
    for (const match of content.matchAll(HEX_COLOR)) {
      violations.push(
        `${rel}:${lineOf(content, match.index ?? 0)}: hardcoded hex color "${match[0]}"`,
      );
    }
  }

  for (const match of content.matchAll(PALETTE_UTILITY)) {
    violations.push(
      `${rel}:${lineOf(content, match.index ?? 0)}: Tailwind palette utility "${match[0]}" — use a semantic token`,
    );
  }

  if (hasReact && file !== ICONS_FILE) {
    for (const match of content.matchAll(LUCIDE_IMPORT)) {
      violations.push(
        `${rel}:${lineOf(content, match.index ?? 0)}: direct lucide-react import — add the icon to icons.ts and use BaseIcon`,
      );
    }
  }

  if (hasVue && file !== VUE_ICONS_FILE) {
    for (const match of content.matchAll(LUCIDE_VUE_IMPORT)) {
      violations.push(
        `${rel}:${lineOf(content, match.index ?? 0)}: direct @lucide/vue import — add the icon to Vue icons.ts and use BaseIcon`,
      );
    }
  }

  // Every source file must have a mirrored unit test under tests/.
  const testBase = relative(SRC, file).replace(/\.(tsx?|vue|css)$/, '');
  if (
    !existsSync(join(TESTS_DIR, `${testBase}.test.ts`)) &&
    !existsSync(join(TESTS_DIR, `${testBase}.test.tsx`))
  ) {
    violations.push(`missing unit test for ${rel}: expected tests/${testBase}.test.ts`);
  }
}

// Scripts also carry mirrored tests under tests/scripts/.
for (const file of collectFiles(join(ROOT, 'scripts'), ['.mjs', '.js', '.ts'])) {
  const rel = relative(ROOT, file).split('\\').join('/');
  const base = rel.replace(/\.(mjs|js|ts)$/, '');
  if (!existsSync(join(TESTS_DIR, `${base}.test.ts`))) {
    violations.push(`missing unit test for ${rel}: expected tests/${base}.test.ts`);
  }
}

const frameworks = [hasReact && 'React', hasVue && 'Vue'].filter(Boolean).join(' + ') || 'none';

if (listOnly) {
  console.log(`Base components checked: ${REQUIRED_COMPONENTS.length} (${frameworks})`);
  console.log(`Source files scanned: ${files.length}`);
  for (const name of REQUIRED_COMPONENTS) console.log(`  ${name}`);
  process.exit(0);
}

console.log('Pattern check');
console.log(`  required base components: ${REQUIRED_COMPONENTS.length} (${frameworks})`);
console.log(`  required theme-options files: ${hasReact ? REQUIRED_THEME_FILES.length : 0}`);
console.log(`  required Vue starter files: ${hasVue ? REQUIRED_VUE_FILES.length : 0}`);
console.log(`  source files scanned: ${files.length}`);
console.log(`  each source file has a mirrored test under tests/: enforced`);

if (violations.length > 0) {
  console.error(`\nPattern check failed with ${violations.length} violation(s):`);
  for (const violation of violations) console.error(`  - ${violation}`);
  process.exit(1);
}

console.log('  components, themes, semantic colors, icons, Vue parity, per-file tests: ok');
