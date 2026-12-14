/**
 * Error de una petición a la API.
 */
export class ApiError extends Error {
  /**
   * @param {number} status Status HTTP, o 0 si no hubo conexión.
   * @param {string} message
   * @param {Object<string, string>|null} [fields]
   * @param {string|null} [code]
   */
  constructor(status, message, fields = null, code = null) {
    super(message);
    this.status = status;
    this.fields = fields;
    this.code = code;
  }
}

/**
 * fetch() con JSON. La sesión viaja en la cookie httpOnly que pone el servidor,
 * así que el token nunca se guarda en JavaScript.
 *
 * @param {string} path
 * @param {{method?: string, body?: object}} [options]
 * @returns {Promise<object|null>}
 * @throws {ApiError}
 */
export async function api(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(path, {
      method,
      credentials: 'same-origin',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.');
  }

  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(
      res.status,
      data?.error ?? 'Ocurrió un error inesperado. Inténtalo de nuevo.',
      data?.fields ?? null,
      data?.code ?? null,
    );
  }
  return data;
}
