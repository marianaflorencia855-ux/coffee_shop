import { AppError } from '../errors.js';
import { COOKIE_NAME, verifyToken } from '../services/auth.js';

/**
 * Crea el middleware que exige sesión y deja el usuario en req.user.
 * Acepta el JWT en "Authorization: Bearer <token>" o en la cookie de sesión.
 *
 * @param {{repo: object, config: object}} deps
 * @returns {import("express").RequestHandler}
 * @throws {AppError} 401 si falta el token o no es válido.
 */
export function requireAuth({ repo, config }) {
  return (req, res, next) => {
    const header = req.get('authorization') ?? '';
    const token = header.startsWith('Bearer ')
      ? header.slice(7).trim()
      : req.cookies?.[COOKIE_NAME];

    if (!token) throw new AppError(401, 'UNAUTHENTICATED', 'Necesitás iniciar sesión');

    let userId;
    try {
      userId = verifyToken(token, config.jwtSecret);
    } catch {
      throw new AppError(401, 'INVALID_TOKEN', 'La sesión no es válida o expiró');
    }

    const user = repo.findById(userId);
    if (!user) throw new AppError(401, 'INVALID_TOKEN', 'La sesión no es válida o expiró');

    req.user = user;
    next();
  };
}
