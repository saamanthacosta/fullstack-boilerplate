import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const root = process.cwd();
const script = resolve(root, 'scripts/check-budget.mjs');
const tempDirs: string[] = [];

const incompressible = (bytes: number): string => randomBytes(bytes).toString('base64');

function makeDist(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), 'budget-'));
  tempDirs.push(dir);
  mkdirSync(join(dir, 'assets'), { recursive: true });
  for (const [name, content] of Object.entries(files)) {
    writeFileSync(join(dir, 'assets', name), content);
  }
  return dir;
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe('check-budget script', () => {
  it('passes when chunks are within budget and lists sizes', () => {
    const dir = makeDist({ 'app-abc.js': 'console.log("ok");', 'app-abc.css': 'body{}' });
    const output = execFileSync(process.execPath, [script, '--dir', dir], { encoding: 'utf8' });
    expect(output).toContain('total JS:');
    expect(output).toContain('within budget: ok');
  });

  it('prints sizes only with --list', () => {
    const dir = makeDist({ 'app-abc.js': 'console.log("ok");' });
    const output = execFileSync(process.execPath, [script, '--dir', dir, '--list'], {
      encoding: 'utf8',
    });
    expect(output).toContain('app-abc.js');
    expect(output).not.toContain('within budget: ok');
  });

  it('fails when a chunk exceeds its budget', () => {
    const dir = makeDist({ 'huge.js': incompressible(300 * 1024) });
    let status = 0;
    let stderr = '';
    try {
      execFileSync(process.execPath, [script, '--dir', dir], { encoding: 'utf8', stdio: 'pipe' });
    } catch (error) {
      const failure = error as { status: number; stderr: string };
      status = failure.status;
      stderr = failure.stderr;
    }
    expect(status).toBe(1);
    expect(stderr).toContain('exceeds max JS chunk');
  });

  it('fails when the output directory has no built assets', () => {
    const dir = makeDist({});
    let status = 0;
    let stderr = '';
    try {
      execFileSync(process.execPath, [script, '--dir', dir], { encoding: 'utf8', stdio: 'pipe' });
    } catch (error) {
      const failure = error as { status: number; stderr: string };
      status = failure.status;
      stderr = failure.stderr;
    }
    expect(status).toBe(1);
    expect(stderr).toContain('no JS/CSS assets found');
  });

  it('measures the real dist output when it exists', () => {
    const dir = makeDist({
      'a.js': incompressible(90 * 1024),
      'b.js': incompressible(90 * 1024),
      'c.js': incompressible(90 * 1024),
      'd.js': incompressible(90 * 1024),
      'e.js': incompressible(90 * 1024),
      'f.js': incompressible(90 * 1024),
      'huge.css': incompressible(40 * 1024),
    });
    let status = 0;
    let stderr = '';
    try {
      execFileSync(process.execPath, [script, '--dir', dir], { encoding: 'utf8', stdio: 'pipe' });
    } catch (error) {
      const failure = error as { status: number; stderr: string };
      status = failure.status;
      stderr = failure.stderr;
    }
    expect(status).toBe(1);
    expect(stderr).toMatch(/total JS: .* exceeds/);
    expect(stderr).toContain('exceeds max CSS chunk');
  });
});
