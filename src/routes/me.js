import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';

/**
 * Crea la ruta del usuario autenticado.
 *
 * @param {{repo: object, config: object}} deps
 * @returns {import("express").Router}
 */
export function meRouter({ repo, config }) {
  const router = Router();

  /**
   * GET /me: datos y posición del usuario en la lista.
   */
  router.get('/me', requireAuth({ repo, config }), (req, res) => {
    const { id, name, email, position, created_at: createdAt } = req.user;
    res.json({ id, name, email, position, total: repo.count(), createdAt });
  });

  return router;
}
