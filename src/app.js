import express from 'express';
import cookieParser from 'cookie-parser';
import { fileURLToPath } from 'node:url';
import { AppError } from './errors.js';
import { createWaitlistRepo } from './repositories/waitlist.js';
import { authRouter } from './routes/auth.js';
import { meRouter } from './routes/me.js';

const publicDir = fileURLToPath(new URL('../public', import.meta.url));
const validationDir = fileURLToPath(new URL('./validation', import.meta.url));

/**
 * Crea la aplicación Express con la API y los archivos estáticos.
 * Los validadores se sirven en /js/shared para que el navegador use las mismas reglas que el servidor.
 *
 * @param {{db: import("better-sqlite3").Database, config: object}} deps
 * @returns {import("express").Express}
 */
export function createApp({ db, config }) {
  const repo = createWaitlistRepo(db);
  const app = express();

  app.disable('x-powered-by');
  /**
   * Agrega la cabecera que impide al navegador adivinar el tipo de contenido.
   */
  app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    next();
  });
  app.use(express.json({ limit: '10kb' }));
  app.use(cookieParser());

  /**
   * GET /api/health: indica que el servidor está activo.
   */
  app.get('/api/health', (req, res) => {
    res.json({ ok: true });
  });
  app.use('/api', authRouter({ repo, config }));
  app.use('/api', meRouter({ repo, config }));

  app.use('/js/shared', express.static(validationDir));
  app.use(express.static(publicDir));

  /**
   * Responde 404 a las rutas de la API que no existen.
   */
  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'No encontrado' });
  });

  /**
   * Manejo central de errores: nunca expone stack traces al cliente.
   */
  app.use((err, req, res, next) => {
    if (err instanceof AppError) {
      const body = { error: err.message, code: err.code };
      if (err.fields) body.fields = err.fields;
      return res.status(err.status).json(body);
    }
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'JSON inválido', code: 'INVALID_JSON' });
    }
    if (err.type === 'entity.too.large') {
      return res.status(413).json({ error: 'El cuerpo de la petición es demasiado grande', code: 'PAYLOAD_TOO_LARGE' });
    }
    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor', code: 'INTERNAL_ERROR' });
  });

  return app;
}
