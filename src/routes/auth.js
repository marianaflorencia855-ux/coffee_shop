import { Router } from 'express';
import { AppError } from '../errors.js';
import { COOKIE_NAME, TOKEN_TTL_SECONDS, hashPassword, signToken, verifyPassword } from '../services/auth.js';
import { validateEmail } from '../validation/email.js';
import { validatePassword } from '../validation/password.js';
import { validateName } from '../validation/name.js';

/**
 * Devuelve { campo: mensaje } para los campos ausentes o vacíos, o null.
 */
function missingFields(body, names) {
  const missing = {};
  for (const name of names) {
    const value = body[name];
    if (typeof value !== 'string' || value.trim() === '') missing[name] = 'Este campo es obligatorio';
  }
  return Object.keys(missing).length ? missing : null;
}

/**
 * Quita espacios y pasa el email a minúsculas.
 */
const normalizeEmail = (email) => email.trim().toLowerCase();
/**
 * Devuelve solo los datos del usuario que se pueden exponer.
 */
const publicUser = ({ id, name, email, position }) => ({ id, name, email, position });

/**
 * Crea las rutas de registro, login y logout.
 *
 * @param {{repo: object, config: object}} deps
 * @returns {import("express").Router}
 */
export function authRouter({ repo, config }) {
  const router = Router();

  /**
   * Firma el token y lo guarda en una cookie httpOnly.
   *
   * @returns {string} El JWT.
   */
  function startSession(res, userId) {
    const token = signToken(userId, config.jwtSecret);
    res.cookie(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: config.isProd,
      maxAge: TOKEN_TTL_SECONDS * 1000,
    });
    return token;
  }

  /**
   * POST /register: valida los datos y anota a la persona en la lista.
   */
  router.post('/register', async (req, res) => {
    const body = req.body ?? {};
    const missing = missingFields(body, ['name', 'email', 'password']);
    if (missing) throw new AppError(400, 'MISSING_FIELDS', 'Faltan campos obligatorios', missing);

    const name = validateName(body.name);
    const email = normalizeEmail(body.email);
    const errors = {};
    if (!name.valid) errors.name = name.error;
    const emailCheck = validateEmail(email);
    if (!emailCheck.valid) errors.email = emailCheck.error;
    const passwordCheck = validatePassword(body.password);
    if (!passwordCheck.valid) errors.password = passwordCheck.error;
    if (Object.keys(errors).length) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Revisá los datos ingresados', errors);
    }

    const passwordHash = await hashPassword(body.password);
    const user = repo.join({ name: name.value, email, passwordHash });
    const token = startSession(res, user.id);

    res.status(201).json({
      message: `¡Listo, ${user.name}! Estás en el puesto #${user.position} de la lista de espera.`,
      user: publicUser(user),
      token,
    });
  });

  /**
   * POST /login: verifica las credenciales e inicia sesión.
   */
  router.post('/login', async (req, res) => {
    const body = req.body ?? {};
    const missing = missingFields(body, ['email', 'password']);
    if (missing) throw new AppError(400, 'MISSING_FIELDS', 'Faltan campos obligatorios', missing);

    const user = repo.findByEmail(normalizeEmail(body.email));
    const ok = await verifyPassword(body.password, user?.password_hash);
    if (!user || !ok) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Email o contraseña incorrectos');
    }

    const token = startSession(res, user.id);
    res.json({ user: publicUser(user), token });
  });

  /**
   * POST /logout: borra la cookie de sesión.
   */
  router.post('/logout', (req, res) => {
    res.clearCookie(COOKIE_NAME, { httpOnly: true, sameSite: 'lax', secure: config.isProd });
    res.status(204).end();
  });

  return router;
}
