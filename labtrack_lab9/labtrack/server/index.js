import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT) || 3001;
const secret = process.env.JWT_SECRET || 'labtrack-dev-secret-change-me';

// DB_FILE дозволяє e2e-тестам працювати з окремою базою, не чіпаючи робочі дані.
const dbFile = process.env.DB_FILE
  ? path.resolve(process.env.DB_FILE)
  : path.join(dir, 'data', 'db.json');

createApp({ dbFile, secret }).listen(port, () => {
  console.log(`LabTrack API: http://localhost:${port}/api`);
});
