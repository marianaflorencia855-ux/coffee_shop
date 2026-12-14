import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

const SCHEMA = fs.readFileSync(new URL('./schema.sql', import.meta.url), 'utf8');

/**
 * Abre la base y aplica el schema.
 * Usa el journal por defecto (no WAL) para que el SQLite MCP, que corre en otro proceso,
 * vea siempre los datos confirmados directamente en kohi.db.
 *
 * @param {string} dbPath Ruta del archivo o ":memory:".
 * @returns {import("better-sqlite3").Database}
 */
export function openDb(dbPath) {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  const db = new Database(dbPath);
  db.pragma('busy_timeout = 5000');
  db.exec(SCHEMA);
  return db;
}
