const LOCAL_PART = /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/;
const DOMAIN_LABEL = /^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/;
const TLD = /^[A-Za-z]{2,}$/;

export const EMAIL_ERROR_MESSAGE = 'Ingresá un email válido';

/**
 * Indica si un email tiene formato válido: parte local sin puntos al inicio, al final
 * ni consecutivos, y dominio con al menos dos etiquetas y TLD de 2+ letras.
 *
 * @param {unknown} value
 * @returns {boolean}
 */
export function isValidEmail(value) {
  if (typeof value !== 'string' || value.length > 254) return false;

  const at = value.lastIndexOf('@');
  if (at <= 0 || value.indexOf('@') !== at) return false;

  const local = value.slice(0, at);
  const domain = value.slice(at + 1);

  if (local.length > 64 || !LOCAL_PART.test(local)) return false;

  if (domain.length > 253) return false;
  const labels = domain.split('.');
  if (labels.length < 2) return false;
  if (!labels.every((l) => l.length <= 63 && DOMAIN_LABEL.test(l))) return false;
  return TLD.test(labels[labels.length - 1]);
}

/**
 * Validación de email compartida por cliente y servidor.
 *
 * @param {unknown} value
 * @returns {{valid: boolean, error?: string}}
 */
export function validateEmail(value) {
  return isValidEmail(value)
    ? { valid: true }
    : { valid: false, error: EMAIL_ERROR_MESSAGE };
}
