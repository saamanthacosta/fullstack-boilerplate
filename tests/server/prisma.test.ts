// @vitest-environment node
import Database from 'better-sqlite3';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { createPrismaClient } from '../../server/db';
import { createPrismaProjectRepository } from '../../server/repository';

const migrationsDir = resolve(process.cwd(), 'prisma/migrations');
const migrationSql = readdirSync(migrationsDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .sort((a, b) => a.name.localeCompare(b.name))
  .map((entry) => readFileSync(join(migrationsDir, entry.name, 'migration.sql'), 'utf8'))
  .join('\n');

const tempDirs: string[] = [];

function createTempDatabase(): string {
  const dir = mkdtempSync(join(tmpdir(), 'frontend-boilerplate-'));
  tempDirs.push(dir);
  const file = join(dir, 'test.db');
  const db = new Database(file);
  db.exec(migrationSql);
  db.close();
  return `file:${file}`;
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe('Prisma project repository', () => {
  it('runs migrations and persists projects through the SQLite adapter', async () => {
    const prisma = createPrismaClient(createTempDatabase());
    try {
      const repository = createPrismaProjectRepository(prisma.project);

      expect(await repository.list()).toEqual([]);

      const first = await repository.create({ name: 'Aurora', status: 'active' });
      const second = await repository.create({ name: 'Lumen', status: 'planning' });
      expect(first.id).toBeTruthy();
      expect(second.status).toBe('planning');

      const listed = await repository.list();
      expect(listed.map((project) => project.name).sort()).toEqual(['Aurora', 'Lumen']);

      expect(await repository.remove(first.id)).toBe(true);
      expect(await repository.remove(first.id)).toBe(false);
      expect(await repository.list()).toHaveLength(1);
    } finally {
      await prisma.$disconnect();
    }
  });
});
