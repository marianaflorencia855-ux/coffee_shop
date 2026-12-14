import { EmailTakenError } from '../errors.js';

/**
 * Crea el repositorio de la lista de espera.
 *
 * @param {import("better-sqlite3").Database} db
 * @returns {{join: Function, findByEmail: Function, findById: Function, count: Function}}
 */
export function createWaitlistRepo(db) {
  const stmts = {
    nextPosition: db.prepare('SELECT COALESCE(MAX(position), 0) + 1 AS next FROM waitlist'),
    insert: db.prepare(
      'INSERT INTO waitlist (name, email, password_hash, position) VALUES (?, ?, ?, ?)',
    ),
    findByEmail: db.prepare('SELECT * FROM waitlist WHERE email = ?'),
    findById: db.prepare(
      'SELECT id, name, email, position, created_at FROM waitlist WHERE id = ?',
    ),
    count: db.prepare('SELECT COUNT(*) AS total FROM waitlist'),
  };

  /**
   * Calcula la posición e inserta en la misma transacción: nadie puede colarse
   * entre el MAX(position) y el INSERT.
   */
  const joinTx = db.transaction(({ name, email, passwordHash }) => {
    const { next } = stmts.nextPosition.get();
    const info = stmts.insert.run(name, email, passwordHash, next);
    return { id: Number(info.lastInsertRowid), name, email, position: next };
  });

  return {
    /**
     * Agrega una persona al final de la lista.
     *
     * @param {{name: string, email: string, passwordHash: string}} data
     * @returns {{id: number, name: string, email: string, position: number}}
     * @throws {EmailTakenError} Si el email ya existe.
     */
    join(data) {
      try {
        return joinTx(data);
      } catch (err) {
        if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') throw new EmailTakenError();
        throw err;
      }
    },
    /**
     * Busca por email; incluye password_hash.
     */
    findByEmail: (email) => stmts.findByEmail.get(email),
    /**
     * Busca por id; no incluye password_hash.
     */
    findById: (id) => stmts.findById.get(id),
    /**
     * Devuelve el total de personas en la lista.
     */
    count: () => stmts.count.get().total,
  };
}
