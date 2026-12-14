# nodejs-hw — 03-validation

Express + MongoDB (Mongoose) API для колекції нотаток: CRUD, пагінація, фільтрація за тегом, текстовий пошук і валідація запитів через celebrate (Joi).

Гілка: `03-validation` · Код: https://github.com/alyona830/nodejs-hw/tree/03-validation

## Запуск

```bash
npm install
cp .env.example .env   # PORT та MONGO_URL (MongoDB Atlas)
npm run seed           # імпорт базових нотаток із notes.json (необов'язково)
npm run dev            # nodemon src/server.js
# або
npm start              # node src/server.js
```

При успішному підключенні: `✅ MongoDB connection established successfully`, потім старт сервера на `PORT` (fallback 3000).

## Структура проєкту

```
src/
  server.js                      # connectMongoDB() -> logger/json/cors -> routes -> 404 -> celebrate errors() -> errorHandler
  constants/tags.js              # TAGS — список можливих тегів
  validations/notesValidation.js # getAllNotesSchema, noteIdSchema, createNoteSchema, updateNoteSchema
  db/connectMongoDB.js
  middleware/                    # logger.js, notFoundHandler.js, errorHandler.js (іменовані експорти)
  models/note.js                 # Note: title required trim; content default '' trim; tag enum TAGS default 'Todo', index; timestamps
  routes/notesRoutes.js          # маршрути + celebrate(...) middleware
  controllers/notesController.js # getAllNotes, getNoteById, createNote, updateNote, deleteNote
notes.json, scripts/seed.js      # базовий набір нотаток та його імпорт
```

## Маршрути

| Метод  | Шлях              | Успіх                                                        |
|--------|-------------------|--------------------------------------------------------------|
| GET    | `/notes`          | `200 { page, perPage, totalNotes, totalPages, notes }`       |
| GET    | `/notes/:noteId`  | `200` об'єкт нотатки (404, якщо не знайдено)                 |
| POST   | `/notes`          | `201` створена нотатка                                       |
| PATCH  | `/notes/:noteId`  | `200` оновлена нотатка (404, якщо не знайдено)               |
| DELETE | `/notes/:noteId`  | `200` видалена нотатка (404, якщо не знайдено)               |

Невідомі маршрути: `404 { "message": "Route not found" }`. Помилки валідації (celebrate): `400`. Інші помилки: статус HttpError або 500, `{ "message": ... }`.

### GET /notes — пагінація та фільтрація

Параметри рядка запиту:

| Параметр  | Значення за замовчуванням | Опис                                          |
|-----------|---------------------------|-----------------------------------------------|
| `page`    | `1`                       | номер сторінки (мінімум 1)                   |
| `perPage` | `10`                      | елементів на сторінці (5–20)                 |
| `tag`     | —                         | фільтр за тегом (одне зі значень `TAGS`, індекс у схемі) |
| `search`  | —                         | текстовий пошук по `title` і `content` (`$regex`, без регістру) |

Приклади:

```
GET /notes?page=1&perPage=5
GET /notes?tag=Todo&search=hello
GET /notes?page=2&perPage=5&tag=Work&search=meet
```

Відповідь:

```json
{
  "page": 1,
  "perPage": 10,
  "totalNotes": 8,
  "totalPages": 1,
  "notes": [ { "_id": "...", "title": "...", "content": "...", "tag": "Todo", "createdAt": "...", "updatedAt": "..." } ]
}
```

### Валідація (celebrate, `src/validations/notesValidation.js`)

- `GET /notes` — `getAllNotesSchema` (query): page ≥ 1, perPage 5–20, tag ∈ TAGS, search — рядок (допускається порожній).
- `GET|DELETE /notes/:noteId` — `noteIdSchema` (params): кастомна перевірка `isValidObjectId` з mongoose → невалідний id дає 400.
- `POST /notes` — `createNoteSchema` (body): `title` обов'язковий (мін. 1 символ), `content` необов'язковий (може бути порожнім), `tag` ∈ TAGS необов'язковий.
- `PATCH /notes/:noteId` — `updateNoteSchema` є об'єктом із ключами сегментів `{ [Segments.BODY]: Joi.object({...}).min(1), [Segments.PARAMS]: noteIdSchema }` і водночас body Joi-схемою; у маршруті: `celebrate({ [Segments.BODY]: updateNoteSchema, [Segments.PARAMS]: noteIdSchema })`. Невалідний `noteId` → 400 з повідомленням `"noteId" must be a valid MongoDB ObjectId`.

Помилки валідації обробляє middleware `errors()` з celebrate у `src/server.js` (перед `errorHandler`).

## Деплой на Render (гілка 03-validation)

1. Web Service із репозиторію, гілка **`03-validation`** — або в існуючого сервісу змінити Branch у Settings.
2. Build: `npm install`; Start: `npm start`.
3. Environment: `MONGO_URL` (рядок Atlas); `PORT` задає сам Render.
4. MongoDB Atlas → Network Access: дозволено `0.0.0.0/0`.
5. Перевірити всі маршрути, пагінацію/пошук і валідацію (400) на задеплоєному URL.
