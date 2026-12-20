import fs from 'node:fs';

// Перед e2e-тестами видаляє базу, щоб кожен прогін починався з чистого стану.
fs.rmSync('server/data/e2e.json', { force: true });
