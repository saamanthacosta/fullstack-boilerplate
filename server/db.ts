import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient } from './generated/prisma/client.ts';
import { resolveDatabaseUrl, serverEnv } from './env.ts';

/** Create a Prisma client for the configured SQLite database. */
export function createPrismaClient(
  url: string = resolveDatabaseUrl(serverEnv.DATABASE_URL),
): PrismaClient {
  return new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) });
}
