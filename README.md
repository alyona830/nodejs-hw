# nodejs-hw — 01-express

Express-додаток для роботи з колекцією нотаток (навчальний проєкт).

## Запуск

```bash
npm install
cp .env.example .env   # або створити .env з PORT=3000
npm run dev            # nodemon src/server.js
# або
npm start              # node src/server.js
```

Сервер слухає порт із змінної оточення `PORT` (fallback — `3000`), завантаженої через `dotenv`.

## Маршрути

| Метод | Шлях              | Відповідь                                            |
|-------|-------------------|-----------------------------------------------------|
| GET   | `/notes`          | `200 { "message": "Retrieved all notes" }`          |
| GET   | `/notes/:noteId`  | `200 { "message": "Retrieved note with ID: <id>" }` |
| GET   | `/test-error`     | `500 { "message": "Simulated server error" }`       |
| *     | інші шляхи        | `404 { "message": "Route not found" }`              |

## Middleware

- `cors` — запити з інших доменів
- `express.json()` — парсинг JSON у body
- `pino-http` — логування HTTP-запитів
- 404 middleware — `Route not found`
- error middleware — `500 { message }`

## Деплой на Render

1. Створити Web Service з репозиторію, гілка `01-express`.
2. Build Command: `npm install`
3. Start Command: `npm start`
4. Environment: `PORT` — Render надає власний порт автоматично; локально/fallback — `3000` (див. `.env.example`).

Посилання на код: https://github.com/alyona830/nodejs-hw/tree/01-express
