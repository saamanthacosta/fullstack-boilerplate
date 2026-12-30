import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('Vue module declarations', () => {
  it('declares *.vue modules for TypeScript', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/vue-shims.d.ts'), 'utf8');
    expect(source).toContain("declare module '*.vue'");
    expect(source).toContain('vite/client');
  });
});
