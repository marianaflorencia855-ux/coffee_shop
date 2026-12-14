import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const env = process.env.NODE_ENV || 'development';
const isProd = env === 'production';

const jwtSecret = process.env.JWT_SECRET || (isProd ? '' : 'dev-secret-no-usar-en-produccion');
if (!jwtSecret) {
  throw new Error('JWT_SECRET es obligatorio cuando NODE_ENV=production');
}

export const config = Object.freeze({
  env,
  isProd,
  port: Number(process.env.PORT) || 3000,
  jwtSecret,
  dbPath:
    process.env.DB_PATH === ':memory:'
      ? ':memory:'
      : path.resolve(projectRoot, process.env.DB_PATH || 'data/kohi.db'),
});
