import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const BCRYPT_ROUNDS = 10;
export const TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60;
export const COOKIE_NAME = 'kohi_token';

/**
 * Hash de relleno: si el email no existe, igual se ejecuta un bcrypt.compare
 * para que el tiempo de respuesta no revele qué emails están registrados.
 */
const DUMMY_HASH = bcrypt.hashSync('kohi-dummy-password', BCRYPT_ROUNDS);

/**
 * Genera el hash bcrypt de una contraseña.
 *
 * @param {string} password
 * @returns {Promise<string>}
 */
export function hashPassword(password) {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

/**
 * Compara una contraseña con su hash. Un hash ausente o inválido devuelve false.
 *
 * @param {string} password
 * @param {string} [hash]
 * @returns {Promise<boolean>}
 */
export async function verifyPassword(password, hash) {
  try {
    return await bcrypt.compare(password, hash ?? DUMMY_HASH);
  } catch {
    return false;
  }
}

/**
 * Firma un JWT para el usuario.
 *
 * @param {number} userId
 * @param {string} secret
 * @returns {string}
 */
export function signToken(userId, secret) {
  return jwt.sign({}, secret, {
    subject: String(userId),
    expiresIn: TOKEN_TTL_SECONDS,
    algorithm: 'HS256',
  });
}

/**
 * Devuelve el id de usuario o lanza si el token es inválido o expiró.
 *
 * @param {string} token
 * @param {string} secret
 * @returns {number}
 */
export function verifyToken(token, secret) {
  const payload = jwt.verify(token, secret, { algorithms: ['HS256'] });
  return Number(payload.sub);
}
