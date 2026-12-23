import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { env } from '../config/env';
import * as schema from './schema';

const { Pool } = pg;

export type AppDatabase = NodePgDatabase<typeof schema>;

export interface DbConnection {
  pool: pg.Pool;
  db: AppDatabase;
  close: () => Promise<void>;
}

export function createDbConnection(connectionString = env.DATABASE_URL): DbConnection {
  const isServerless = Boolean(process.env.VERCEL);
  const pool = new Pool({
    connectionString,
    max: isServerless ? 5 : 15,
    idleTimeoutMillis: isServerless ? 10_000 : 30_000,
    connectionTimeoutMillis: 10_000,
  });

  const db = drizzle(pool, { schema });

  return {
    pool,
    db,
    close: async () => {
      await pool.end();
    },
  };
}
