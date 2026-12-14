import { createApp } from './app.js';
import { config } from './config.js';
import { openDb } from './db/index.js';

const db = openDb(config.dbPath);
const app = createApp({ db, config });

app.listen(config.port, () => {
  console.log(`Kōhi escuchando en http://localhost:${config.port} (${config.env}) — base: ${config.dbPath}`);
});
