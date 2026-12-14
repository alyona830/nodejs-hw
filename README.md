# nodejs-hw — 04-auth

Express + MongoDB (Mongoose) API для **приватних** нотаток користувачів: реєстрація, логін, логаут, сесії в кукі, CRUD нотаток лише для авторизованих власників, пагінація/фільтрація/пошук і валідація через celebrate (Joi).

Гілка: `04-auth` · Код: https://github.com/alyona830/nodejs-hw/tree/04-auth

## Запуск

```bash
npm install
cp .env.example .env   # PORT та MONGO_URL (MongoDB Atlas)
npm run seed           # демо-користувач demo@example.com / password123 + базові нотатки з notes.json (необов'язково)
npm run dev            # nodemon src/server.js
# або
npm start              # node src/server.js
```

При успішному підключенні: `✅ MongoDB connection established successfully`, потім старт сервера на `PORT` (fallback 3000).

## Структура проєкту

```
src/
  server.js                      # connectMongoDB() -> logger/json/cors/cookieParser -> routes -> 404 -> celebrate errors() -> errorHandler
  constants/                     # tags.js (TAGS), time.js (FIFTEEN_MINUTES, ONE_DAY)
  validations/                   # notesValidation.js, authValidation.js (registerUserSchema, loginUserSchema)
  db/connectMongoDB.js
  middleware/                    # logger.js, notFoundHandler.js, errorHandler.js, authenticate.js
  models/                        # note.js (з userId), user.js (toJSON без пароля, pre('save') username=email), session.js
  services/auth.js               # createSession(), setSessionCookies()
  routes/                        # notesRoutes.js (authenticate на всіх маршрутах), authRoutes.js
  controllers/                   # notesController.js, authController.js (registerUser, loginUser, refreshUserSession, logoutUser)
notes.json, scripts/seed.js      # базовий набір нотаток для демо-користувача та його імпорт
```

## Авторизація (сесії в кукі)

| Метод | Шлях            | Що робить                                                                 |
|-------|-----------------|---------------------------------------------------------------------------|
| POST  | `/auth/register`| Створює користувача (пароль хешується bcrypt), сесію і кукі → `201` user без пароля; зайнятий email → `400 Email in use` |
| POST  | `/auth/login`   | Перевіряє email+password, видаляє стару сесію, створює нову і кукі → `200` user; невірні дані → `401 Invalid credentials` |
| POST  | `/auth/refresh` | За кукі `sessionId`+`refreshToken`: ротація сесії → `200 {"message":"Session refreshed"}`; нема сесії → `401 Session not found`, прострочена → `401 Session token expired` |
| POST  | `/auth/logout`  | Видаляє сесію, очищає кукі → `204` без тіла                                |

Кукі сесії (усі: `httpOnly: true, secure: true, sameSite: 'none'`): `accessToken` (15 хв), `refreshToken` і `sessionId` (1 день). Токени випадкові (`crypto.randomBytes`) і зберігаються в колекції `sessions` — доступ на `accessToken`, оновлення на `refreshToken`.

Middleware `authenticate` (іменований експорт) стоїть на всіх маршрутах нотаток: шукає сесію за парою кукі `sessionId` + `accessToken`; нема accessToken → `401 Missing access token`, нема/не знайдено сесії → `401 Session not found`, прострочений access → `401 Access token expired`; далі `req.user`.

## Приватні нотатки

`Note.userId` — обовʼязковий ObjectId (ref `User`). Усі контролери scope-ляться на `req.user._id` (`find({userId})`, `findOne({_id, userId})`, `findOneAndUpdate/Delete`): чужа або відсутня нотатка → `404 Note not found`. `createNote` додає `userId` з `req.user._id`.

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
- `PATCH /notes/:noteId` — валідація сегментів у маршруті: `celebrate({ [Segments.BODY]: updateNoteSchema, [Segments.PARAMS]: noteIdSchema })`, де `updateNoteSchema` — body-схема Joi з `.min(1)`. Невалідний `noteId` → 400 з повідомленням `"noteId" must be a valid MongoDB ObjectId`.

Помилки валідації обробляє middleware `errors()` з celebrate у `src/server.js` (перед `errorHandler`).

## Деплой на Render (гілка 04-auth)

1. Web Service із репозиторію, гілка **`04-auth`** — або в існуючого сервісу змінити Branch у Settings.
2. Build: `npm install`; Start: `npm start`.
3. Environment: `MONGO_URL` (рядок Atlas); `PORT` задає сам Render.
4. MongoDB Atlas → Network Access: дозволено `0.0.0.0/0`.
5. Перевірити всі маршрути, пагінацію/пошук і валідацію (400) на задеплоєному URL.
