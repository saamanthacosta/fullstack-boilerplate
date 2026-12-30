import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const read = (file: string) => readFileSync(resolve(root, file), 'utf8');

describe('boilerplate tooling', () => {
  it('ships ESLint and Prettier configuration and scripts', () => {
    const pkg = JSON.parse(read('package.json')) as {
      scripts: Record<string, string>;
      dependencies: Record<string, string>;
      devDependencies: Record<string, string>;
    };
    expect(existsSync(resolve(root, 'eslint.config.js'))).toBe(true);
    expect(existsSync(resolve(root, '.prettierrc.json'))).toBe(true);
    expect(existsSync(resolve(root, '.prettierignore'))).toBe(true);
    expect(pkg.scripts.lint).toBe('eslint .');
    expect(pkg.scripts.format).toContain('prettier');
    expect(pkg.scripts['format:check']).toContain('prettier --check');
    expect(pkg.devDependencies.eslint).toBeTruthy();
    expect(pkg.devDependencies.prettier).toBeTruthy();
    if (pkg.dependencies.vue) expect(read('eslint.config.js')).toContain('eslint-plugin-vue');
    if (pkg.dependencies.react) expect(read('eslint.config.js')).toContain('jsx-a11y');
  });

  it('ships Husky hooks with lint-staged on commit and checks on push', () => {
    const pkg = JSON.parse(read('package.json')) as {
      scripts: Record<string, string>;
      devDependencies: Record<string, string>;
      'lint-staged': Record<string, string | string[]>;
    };
    expect(pkg.scripts.prepare).toBe('husky');
    expect(pkg.devDependencies.husky).toBeTruthy();
    expect(pkg.devDependencies['lint-staged']).toBeTruthy();
    expect(pkg['lint-staged']).toBeTruthy();
    expect(existsSync(resolve(root, '.husky/pre-commit'))).toBe(true);
    expect(existsSync(resolve(root, '.husky/pre-push'))).toBe(true);
    expect(read('.husky/pre-commit')).toContain('lint-staged');
    expect(read('.husky/pre-push')).toContain('npm run test');
    expect(read('.husky/pre-push')).toContain('npm run typecheck');
    expect(statSync(resolve(root, '.husky/pre-commit')).mode & 0o111).toBeGreaterThan(0);
    expect(statSync(resolve(root, '.husky/pre-push')).mode & 0o111).toBeGreaterThan(0);
  });

  it('ships the full-stack starter, CI, deployment, and repo hygiene files', () => {
    for (const file of [
      'prisma/schema.prisma',
      'prisma.config.ts',
      'server/app.ts',
      'server/index.ts',
      'server/db.ts',
      '.env.example',
      'Dockerfile',
      '.dockerignore',
      '.github/workflows/ci.yml',
      'renovate.json',
      'LICENSE',
      'playwright.config.ts',
      'tsconfig.server.json',
    ]) {
      expect(existsSync(resolve(root, file))).toBe(true);
    }
    const pkg = JSON.parse(read('package.json')) as {
      scripts: Record<string, string>;
      dependencies: Record<string, string>;
      devDependencies: Record<string, string>;
    };
    expect(pkg.dependencies.hono).toBeTruthy();
    expect(pkg.dependencies.zod).toBeTruthy();
    expect(pkg.dependencies['@prisma/client']).toBeTruthy();
    expect(pkg.dependencies['@prisma/adapter-better-sqlite3']).toBeTruthy();
    const hasReact = Boolean(pkg.dependencies.react);
    const hasVue = Boolean(pkg.dependencies.vue);
    if (hasReact) {
      expect(pkg.dependencies['@tanstack/react-query']).toBeTruthy();
      expect(pkg.dependencies.zustand).toBeTruthy();
      expect(pkg.dependencies['react-router-dom']).toBeTruthy();
      expect(existsSync(resolve(root, '.storybook/main.ts'))).toBe(true);
    }
    if (hasVue) {
      expect(pkg.dependencies['@tanstack/vue-query']).toBeTruthy();
      expect(pkg.dependencies.pinia).toBeTruthy();
      expect(pkg.dependencies['vue-router']).toBeTruthy();
    }
    expect(pkg.devDependencies.prisma).toBeTruthy();
    expect(pkg.devDependencies.msw).toBeTruthy();
    expect(pkg.devDependencies['@playwright/test']).toBeTruthy();
    if (hasReact) expect(pkg.devDependencies.storybook).toBeTruthy();
    expect(pkg.scripts['dev:full']).toContain('concurrently');
    expect(pkg.scripts['db:deploy']).toContain('prisma');
    expect(pkg.scripts['test:e2e']).toContain('playwright');
    if (hasReact) expect(pkg.scripts['build:storybook']).toContain('storybook build');
    expect(pkg.scripts.check).toContain('check:budget');
    expect(pkg.scripts.postinstall).toBe('prisma generate');
  });

  it('ships HTML entrypoints and TypeScript configs for the frameworks present', () => {
    const pkg = JSON.parse(read('package.json')) as { dependencies: Record<string, string> };
    const hasReact = Boolean(pkg.dependencies.react);
    const hasVue = Boolean(pkg.dependencies.vue);
    const index = read('index.html');
    if (hasReact) {
      expect(index).toContain('/src/main.tsx');
      expect(index).toContain('id="root"');
    }
    if (hasVue) {
      const vueEntry = existsSync(resolve(root, 'vue.html')) ? read('vue.html') : index;
      expect(vueEntry).toContain('/src/vue/main.ts');
      expect(vueEntry).toContain('id="app"');
      expect(existsSync(resolve(root, 'tsconfig.vue.json'))).toBe(true);
      expect(read('tsconfig.vue.json')).toContain('src/vue/**/*.vue');
    }
    if (hasReact && hasVue) {
      expect(read('vite.config.ts')).toContain("new URL('./vue.html', import.meta.url)");
    }
    expect(existsSync(resolve(root, 'tsconfig.json'))).toBe(true);
  });

  it('enforces 80% coverage per file in Vitest', () => {
    const config = read('vite.config.ts');
    expect(config).toContain('perFile: true');
    expect(config).toContain('lines: 80');
    expect(config).toContain('functions: 80');
    expect(config).toContain('statements: 80');
    expect(config).toContain('branches: 80');
  });
});
