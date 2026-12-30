import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { createApp } from './app.ts';
import { createPrismaClient } from './db.ts';
import { serverEnv } from './env.ts';
import { createPrismaProjectRepository } from './repository.ts';

const prisma = createPrismaClient();
const app = createApp(createPrismaProjectRepository(prisma.project));

if (serverEnv.NODE_ENV === 'production') {
  app.use('*', serveStatic({ root: './dist' }));
  app.get('*', serveStatic({ path: './dist/index.html' }));
}

serve({ fetch: app.fetch, port: serverEnv.PORT }, (info) => {
  console.log(`API server listening on http://127.0.0.1:${info.port}`);
});

async function shutdown(): Promise<void> {
  await prisma.$disconnect();
  process.exit(0);
}

process.on('SIGINT', () => void shutdown());
process.on('SIGTERM', () => void shutdown());
