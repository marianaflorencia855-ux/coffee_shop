export const PASSWORD_ERROR_MESSAGE =
  'La contraseña debe tener al menos 8 caracteres, una mayúscula y un número';

/**
 * Exige 8 a 72 caracteres (bcrypt ignora lo que pasa de 72 bytes), una mayúscula y un número.
 *
 * @param {unknown} value
 * @returns {{valid: boolean, error?: string}}
 */
export function validatePassword(value) {
  const ok =
    typeof value === 'string' &&
    value.length >= 8 &&
    value.length <= 72 &&
    /[A-Z]/.test(value) &&
    /[0-9]/.test(value);
  return ok ? { valid: true } : { valid: false, error: PASSWORD_ERROR_MESSAGE };
}
