import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { env } from '../config/env';
import { createDbConnection } from './index';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const MIGRATIONS_FOLDER = path.resolve(__dirname, '../../drizzle');

export async function runMigrations(connectionString = env.DATABASE_URL): Promise<void> {
  const conn = createDbConnection(connectionString);
  try {
    await migrate(conn.db, { migrationsFolder: MIGRATIONS_FOLDER });
  } finally {
    await conn.close();
  }
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  runMigrations()
    .then(() => {
      console.log('Database migrations applied successfully.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Failed to apply migrations:', err);
      process.exit(1);
    });
}
