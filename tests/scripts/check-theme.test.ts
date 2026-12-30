import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const script = resolve(root, 'scripts/check-theme.mjs');

describe('check-theme script', () => {
  it('passes the theme, palette, contrast, and breakpoint contract', () => {
    const output = execFileSync(process.execPath, [script], { encoding: 'utf8' });
    expect(output).toContain('contrast pairs checked: 1800');
    expect(output).toContain('parity, mapping, palettes, contrast, and breakpoints: ok');
  });

  it('prints inventories in --list mode', () => {
    const output = execFileSync(process.execPath, [script, '--list'], { encoding: 'utf8' });
    expect(output).toContain('Light base tokens');
    expect(output).toContain('Palettes (24)');
  });
});
