import { env } from './config/env';
import { createDbConnection } from './db/index';
import { buildApp } from './app';

async function main() {
  const dbConn = createDbConnection(env.DATABASE_URL);
  const app = await buildApp({
    db: dbConn.db,
    logger: env.NODE_ENV !== 'production',
  });

  const shutdown = async () => {
    await app.close();
    await dbConn.close();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  await app.listen({ port: env.PORT, host: env.HOST });
  console.log(`SKD CAT API server running at http://${env.HOST}:${env.PORT}`);
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
