# nodejs-hw — 02-mongodb

Express + MongoDB (Mongoose) API для колекції нотаток. CRUD-операції, модульна структура коду.

Гілка: `02-mongodb` · Код: https://github.com/alyona830/nodejs-hw/tree/02-mongodb

## Запуск

```bash
npm install
cp .env.example .env   # заповнити PORT та MONGO_URL (MongoDB Atlas)
npm run seed           # імпорт базових нотаток із notes.json (необов'язково)
npm run dev            # nodemon src/server.js
# або
npm start              # node src/server.js
```

При успішному підключенні до БД сервер виводить `✅ MongoDB connection established successfully`, і лише після цього починає слухати порт (з'єднання встановлюється до запуску сервера).

## Змінні оточення (.env)

| Змінна      | Опис                                                   |
|-------------|--------------------------------------------------------|
| `PORT`      | порт сервера (fallback — 3000)                         |
| `MONGO_URL` | рядок підключення до MongoDB Atlas, напр. `mongodb+srv://user:pass@cluster.mongodb.net/notesdb?retryWrites=true&w=majority` |

Назви змінних не змінювати. На Render `MONGO_URL` додати у Environment Variables сервісу.

## Структура проєкту

```
src/
  server.js                 # точка входу: connectMongoDB() -> middleware -> routes -> 404 -> error
  db/connectMongoDB.js      # підключення до MongoDB через mongoose
  middleware/
    logger.js               # pino-http (+ pino-pretty)
    notFoundHandler.js      # 404 { message: 'Route not found' }
    errorHandler.js         # err.status || 500 { message }
  models/note.js            # Mongoose-схема Note (timestamps: true)
  routes/notesRoutes.js     # маршрути /notes
  controllers/notesController.js  # getAllNotes, getNoteById, createNote, updateNote, deleteNote
notes.json                  # базовий набір нотаток для імпорту в MongoDB
scripts/seed.js             # імпорт notes.json у БД (npm run seed)
```

## Модель Note

- `title` — обов'язковий рядок, `trim: true`
- `content` — рядок, `default: ''`, `trim: true`
- `tag` — enum: Work, Personal, Meeting, Shopping, Ideas, Travel, Finance, Health, Important, Todo; `default: 'Todo'`
- `createdAt` / `updatedAt` — автоматично (`timestamps: true`)
- Колекція в MongoDB: `notes`

## Маршрути

| Метод  | Шлях              | Успіх                    | Не знайдено        |
|--------|-------------------|--------------------------|--------------------|
| GET    | `/notes`          | `200` масив нотаток      | —                  |
| GET    | `/notes/:noteId`  | `200` об'єкт нотатки     | `404 Note not found` |
| POST   | `/notes`          | `201` створена нотатка   | `400/500` валідація |
| PATCH  | `/notes/:noteId`  | `200` оновлена нотатка   | `404 Note not found` |
| DELETE | `/notes/:noteId`  | `200` видалена нотатка   | `404 Note not found` |

Невідомі маршрути: `404 { "message": "Route not found" }`. Помилки: `{ "message": <повідомлення> }` зі статусом `err.status || 500` (404 для відсутньої нотатки — через `http-errors`).

### Приклад POST /notes

```bash
curl -X POST https://<host>/notes \
  -H "Content-Type: application/json" \
  -d '{"title":"New note","content":"Text","tag":"Work"}'
```

## Деплой на Render (гілка 02-mongodb)

1. Web Service із репозиторію, гілка **`02-mongodb`** (увага: не `01-express`).
2. Build Command: `npm install`; Start Command: `npm start`.
3. Environment Variables: `MONGO_URL` — повний рядок Atlas (`PORT` задає сам Render).
4. У MongoDB Atlas у Network Access дозволено `0.0.0.0/0`.
5. Перевірити всі 5 маршрутів на задеплоєному URL (див. таблицю вище).
