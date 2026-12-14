export const NAME_ERROR_MESSAGE = 'El nombre debe tener entre 1 y 60 caracteres';

/**
 * Valida que el nombre tenga entre 1 y 60 caracteres.
 *
 * @param {unknown} value
 * @returns {{valid: boolean, value?: string, error?: string}}
 */
export function validateName(value) {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  return trimmed.length >= 1 && trimmed.length <= 60
    ? { valid: true, value: trimmed }
    : { valid: false, error: NAME_ERROR_MESSAGE };
}
