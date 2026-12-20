import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const isProduction = process.env.NODE_ENV === 'production';
const port = Number(process.env.PORT) || 3001;

// У production секрет обов’язковий: стандартне значення відоме всім і дозволило б підробити токен.
if (isProduction && !process.env.JWT_SECRET) {
  console.error(
    'JWT_SECRET не задано. Задайте змінну середовища перед запуском у production.',
  );
  process.exit(1);
}
const secret = process.env.JWT_SECRET || 'labtrack-dev-secret-change-me';

// DB_FILE дозволяє тестам і хостингу вказати інше місце для даних (наприклад, змонтований диск).
const dbFile = process.env.DB_FILE
  ? path.resolve(process.env.DB_FILE)
  : path.join(dir, 'data', 'db.json');

// Якщо фронтенд зібрано (каталог dist), сервер роздає його разом з API.
const distDir = path.join(dir, '..', 'dist');
const staticDir = fs.existsSync(path.join(distDir, 'index.html')) ? distDir : null;

createApp({ dbFile, secret, staticDir }).listen(port, () => {
  console.log(`LabTrack: http://localhost:${port}`);
  console.log(
    staticDir ? 'Фронтенд: роздається з dist/' : 'Фронтенд: dist/ немає, лише API',
  );
});
