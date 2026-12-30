#!/usr/bin/env node
/**
 * Bundle-size budget check for the built `dist/` output.
 *
 * Usage:
 *   node scripts/check-budget.mjs              # fail when a budget is exceeded
 *   node scripts/check-budget.mjs --list       # print sizes only
 *   node scripts/check-budget.mjs --dir <path> # check another build output
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

/** Gzipped budgets in KB (1 KB = 1024 bytes). Tune per project. */
export const BUDGETS = {
  maxJsChunkKb: 200,
  maxTotalJsKb: 500,
  maxCssChunkKb: 30,
};

const args = process.argv.slice(2);
const listOnly = args.includes('--list');
const dirIndex = args.indexOf('--dir');
const distDir = dirIndex >= 0 ? resolve(args[dirIndex + 1] ?? '') : join(ROOT, 'dist');
const assetsDir = join(distDir, 'assets');

/** @returns {{ file: string, kind: 'js' | 'css', gzipKb: number }[]} */
export function measureAssets(directory = assetsDir) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.(js|css)$/.test(entry.name))
    .map((entry) => {
      const content = readFileSync(join(directory, entry.name));
      return {
        file: entry.name,
        kind: entry.name.endsWith('.js') ? 'js' : 'css',
        gzipKb: gzipSync(content).length / 1024,
      };
    })
    .sort((a, b) => b.gzipKb - a.gzipKb);
}

export function evaluateBudget(assets) {
  const violations = [];
  let totalJs = 0;
  for (const asset of assets) {
    if (asset.kind === 'js') {
      totalJs += asset.gzipKb;
      if (asset.gzipKb > BUDGETS.maxJsChunkKb) {
        violations.push(
          `${asset.file}: ${asset.gzipKb.toFixed(1)} KB gzip exceeds max JS chunk ${BUDGETS.maxJsChunkKb} KB`,
        );
      }
    } else if (asset.gzipKb > BUDGETS.maxCssChunkKb) {
      violations.push(
        `${asset.file}: ${asset.gzipKb.toFixed(1)} KB gzip exceeds max CSS chunk ${BUDGETS.maxCssChunkKb} KB`,
      );
    }
  }
  if (totalJs > BUDGETS.maxTotalJsKb) {
    violations.push(`total JS: ${totalJs.toFixed(1)} KB gzip exceeds ${BUDGETS.maxTotalJsKb} KB`);
  }
  return { violations, totalJs };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const assets = measureAssets();
  if (assets.length === 0) {
    console.error(
      `Bundle budget check failed: no JS/CSS assets found in ${assetsDir}. Run "npm run build" first.`,
    );
    process.exit(1);
  }
  const { violations, totalJs } = evaluateBudget(assets);
  console.log('Bundle budget check (gzip)');
  for (const asset of assets)
    console.log(
      `  ${asset.kind.toUpperCase().padEnd(3)} ${asset.gzipKb.toFixed(1).padStart(6)} KB  ${asset.file}`,
    );
  console.log(`  total JS: ${totalJs.toFixed(1)} KB (budget ${BUDGETS.maxTotalJsKb} KB)`);
  console.log(
    `  budgets: JS chunk <= ${BUDGETS.maxJsChunkKb} KB, CSS chunk <= ${BUDGETS.maxCssChunkKb} KB`,
  );
  if (listOnly) process.exit(0);
  if (violations.length > 0) {
    console.error(`\nBundle budget failed with ${violations.length} violation(s):`);
    for (const violation of violations) console.error(`  - ${violation}`);
    process.exit(1);
  }
  console.log(`  relative output: ${relative(ROOT, distDir)} — within budget: ok`);
}
