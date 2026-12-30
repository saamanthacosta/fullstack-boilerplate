import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('vitest type declarations', () => {
  it('declares the toHaveNoViolations assertion matcher', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/test/vitest.d.ts'), 'utf8');
    expect(source).toContain('toHaveNoViolations');
    expect(source).toContain("declare module 'vitest'");
  });
});
