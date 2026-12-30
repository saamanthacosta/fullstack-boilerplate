import 'dotenv/config';
import { resolve } from 'node:path';
import { defineConfig } from 'prisma/config';

function databaseUrl(): string {
  const raw = process.env.DATABASE_URL ?? 'file:./server/dev.db';
  if (raw.startsWith('file:./'))
    return `file:${resolve(process.cwd(), raw.slice('file:./'.length))}`;
  return raw;
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: databaseUrl(),
  },
});
