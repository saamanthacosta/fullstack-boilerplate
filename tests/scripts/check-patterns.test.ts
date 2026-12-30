import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const script = resolve(root, 'scripts/check-patterns.mjs');

describe('check-patterns script', () => {
  it('passes component, Vue parity, icon, and per-file test checks', () => {
    const output = execFileSync(process.execPath, [script], { encoding: 'utf8' });
    expect(output).toMatch(/required base components: 25 \((React \+ Vue|React|Vue)\)/);
    expect(output).toContain('Vue parity, per-file tests: ok');
  });

  it('prints inventories in --list mode', () => {
    const output = execFileSync(process.execPath, [script, '--list'], { encoding: 'utf8' });
    expect(output).toMatch(/Base components checked: 25/);
  });
});
