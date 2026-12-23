import type { IncomingMessage, ServerResponse } from 'node:http';
import { createDbConnection } from './db/index';
import { buildApp } from './app';
import { env } from './config/env';

type RequestDispatcher = (req: IncomingMessage, res: ServerResponse) => void;

let cachedDispatcher: Promise<RequestDispatcher> | null = null;

function getDispatcher(): Promise<RequestDispatcher> {
  if (!cachedDispatcher) {
    cachedDispatcher = (async () => {
      const dbConn = createDbConnection(env.DATABASE_URL);
      const app = await buildApp({
        db: dbConn.db,
        logger: false,
      });
      await app.ready();
      return (req: IncomingMessage, res: ServerResponse) => {
        app.server.emit('request', req, res);
      };
    })().catch((err) => {
      cachedDispatcher = null;
      throw err;
    });
  }
  return cachedDispatcher;
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const dispatch = await getDispatcher();
  dispatch(req, res);
}
