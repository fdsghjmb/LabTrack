# LabTrack

Веб-трекер лабораторних робіт: предмет, номер, дедлайн і статус (не розпочато, в роботі, здано, захищено).

## Запуск

```bash
npm install
npm run dev:all   # API на :3001 і фронтенд на :5173 (Vite проксує /api)
```

Окремо: `npm run server` (лише API) та `npm run dev` (лише фронтенд). Секрет JWT задається змінною `JWT_SECRET`, порт API змінною `PORT`.

## API

| Метод         | Шлях                                | Доступ    |
| ------------- | ----------------------------------- | --------- |
| POST          | /api/auth/register, /api/auth/login | відкритий |
| GET           | /api/auth/me                        | токен     |
| GET, POST     | /api/labs                           | токен     |
| PATCH, DELETE | /api/labs/:id                       | токен     |

Токен передається в заголовку `Authorization: Bearer <token>`. Помилки повертаються як `{ "error": "..." }`.

## Перевірки

```bash
npm run lint          # ESLint
npm run format:check  # Prettier
npm run test:api        # інтеграційні тести API (node:test)
npm run test:unit       # юніт- і компонентні тести (Vitest)
npm run test:coverage   # те саме з звітом покриття (coverage/index.html)
npm run test:e2e        # наскрізні тести (Cypress): сервер з окремою базою + фронтенд + cypress run
npm run cy:open         # те саме, але в інтерактивному вікні Cypress
```

Git hooks (Husky): `pre-commit` запускає lint-staged, `pre-push` запускає ESLint, Prettier і компонентні тести.

## Структура

- `src/app` – кореневий компонент і маршрути
- `src/pages` – сторінки
- `src/features` – доменна логіка (`auth`, `labs`)
- `src/shared` – повторно використовувані компоненти та утиліти
- `server` – Express API (маршрути, авторизація, валідація, JSON-сховище, тести)
- `cypress` – e2e-тести (`e2e/`), власні команди (`support/commands.js`)

## Деплой

Один Node-сервіс віддає і API, і зібраний фронтенд (`npm run build`, потім `npm start`).

Змінні середовища (див. `.env.example`):

| Змінна       | Призначення                                                  |
| ------------ | ------------------------------------------------------------ |
| `NODE_ENV`   | `production` вмикає перевірку секрету                        |
| `JWT_SECRET` | обов’язкова в production, довгий випадковий рядок            |
| `PORT`       | порт сервера (хостинг зазвичай задає сам)                    |
| `DB_FILE`    | шлях до файлу даних, для постійного зберігання потрібен диск |

### Render

1. Опублікуйте репозиторій на GitHub.
2. Render: **New → Blueprint**, оберіть репозиторій. Файл `render.yaml` створить сервіс і згенерує `JWT_SECRET`.
3. Після збірки відкрийте адресу сервісу й перевірте `/api/health`.

На безкоштовному тарифі файлова система тимчасова: `db.json` очищується після перезапуску. Для постійних даних потрібен диск або зовнішня база.

### Docker

```bash
docker build -t labtrack .
docker run -p 3001:3001 -e JWT_SECRET=$(openssl rand -hex 32) -v labtrack-data:/data labtrack
```

### CI

`.github/workflows/ci.yml` запускає ESLint, Prettier, серверні та юніт-тести з покриттям, збірку й e2e-тести Cypress на кожен push і Pull Request.
