import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { resolve } from 'node:path';
import { PrismaClient } from '../server/generated/prisma/client.ts';

function databaseUrl(): string {
  const raw = process.env.DATABASE_URL ?? 'file:./server/dev.db';
  if (raw.startsWith('file:./'))
    return `file:${resolve(process.cwd(), raw.slice('file:./'.length))}`;
  return raw;
}

const prisma = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url: databaseUrl() }) });

const seedProjects = [
  { name: 'Aurora', status: 'active' },
  { name: 'Lumen', status: 'planning' },
  { name: 'Meridian', status: 'archived' },
];

async function main(): Promise<void> {
  for (const project of seedProjects) {
    const existing = await prisma.project.findFirst({ where: { name: project.name } });
    if (!existing) await prisma.project.create({ data: project });
  }
  console.log(`Seeded ${seedProjects.length} projects.`);
}

await main();
await prisma.$disconnect();
