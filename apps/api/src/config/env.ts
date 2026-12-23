import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function findRepoRoot(startDir: string): string {
  let dir = startDir;
  for (let i = 0; i < 8; i++) {
    if (
      fs.existsSync(path.join(dir, 'docker-compose.yml')) ||
      (fs.existsSync(path.join(dir, 'storage')) && fs.existsSync(path.join(dir, 'templates')))
    ) {
      return dir;
    }
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return process.cwd();
}

export const REPO_ROOT = findRepoRoot(__dirname);

dotenv.config({ path: path.join(REPO_ROOT, '.env') });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  HOST: z.string().default('0.0.0.0'),
  APP_ORIGIN: z.string().default('http://localhost:5173'),
  COOKIE_SECRET: z
    .string()
    .min(16)
    .default('skd-cpns-dev-secret-key-change-in-production-2026'),
  DATABASE_URL: z
    .string()
    .default('postgresql://skd_user:skd_password@localhost:5439/skd_cat'),
  TEST_DATABASE_URL: z
    .string()
    .default('postgresql://skd_user:skd_password@localhost:5439/skd_cat_test'),
  NETWORK_GRACE_SECONDS: z.coerce.number().int().min(0).max(60).default(5),
  SESSION_COOKIE_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(7),
  GUEST_COOKIE_TTL_DAYS: z.coerce.number().int().min(1).max(30).default(3),
  STORAGE_DRIVER: z.enum(['local', 's3']).default('local'),
  STORAGE_LOCAL_ROOT: z.string().default('./storage'),
  MAX_UPLOAD_SIZE_BYTES: z.coerce.number().int().min(1024).default(2 * 1024 * 1024),
  S3_ENDPOINT: z.string().optional().default(''),
  S3_REGION: z.string().optional().default('auto'),
  S3_BUCKET: z.string().optional().default(''),
  S3_ACCESS_KEY_ID: z.string().optional().default(''),
  S3_SECRET_ACCESS_KEY: z.string().optional().default(''),
  S3_PUBLIC_BASE_URL: z.string().optional().default(''),
  SEED_ADMIN_EMAIL: z.string().email().default('admin@skdcat.local'),
  SEED_ADMIN_PASSWORD: z.string().min(8).default('AdminSKD2026!'),
  SEED_ADMIN_NAME: z.string().default('Administrator SKD'),
  SEED_USER_EMAIL: z.string().email().default('peserta@skdcat.local'),
  SEED_USER_PASSWORD: z.string().min(8).default('PesertaSKD2026!'),
  SEED_USER_NAME: z.string().default('Budi Santoso'),
});

export type AppEnv = z.infer<typeof envSchema>;

export const env: AppEnv = envSchema.parse(process.env);

export function resolveStorageRoot(customRoot?: string): string {
  const root = customRoot ?? env.STORAGE_LOCAL_ROOT;
  return path.isAbsolute(root) ? root : path.resolve(REPO_ROOT, root);
}
