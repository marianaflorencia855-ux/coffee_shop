/**
 * Error con status HTTP que el manejador central convierte en respuesta JSON.
 */
export class AppError extends Error {
  /**
   * @param {number} status Status HTTP.
   * @param {string} code Código de error.
   * @param {string} message Mensaje para el usuario.
   * @param {Object<string, string>} [fields] Errores por campo.
   */
  constructor(status, code, message, fields) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

/**
 * Error 409: el email ya está en la lista de espera.
 */
export class EmailTakenError extends AppError {
  constructor() {
    super(409, 'EMAIL_TAKEN', 'Ese email ya está en la lista de espera');
  }
}
