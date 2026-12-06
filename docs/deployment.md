# Публикация

Приложение состоит из двух частей, обе опубликованы на Render из одного репозитория.

| Часть | Тип на Render | Рабочая папка | Публичный адрес |
|---|---|---|---|
| Frontend (React + Vite) | Static Site | `frontend` | https://library-frontend-d4ym.onrender.com |
| Backend (Node + Express) | Web Service | `backend` | https://web-praktikum.onrender.com |
| База и вход | Supabase | — | проект Supabase |

Репозиторий: https://github.com/gonkionline005-cloud/web-praktikum

Проверка backend: https://web-praktikum.onrender.com/api/health → `{"status":"ok"}`

## Команды на Render

Backend (Web Service):

- Root directory: `backend`
- Build command: `npm ci && npm run build`
- Start command: `npm start` (запускает `node dist/index.js`, без tsx и без `.env`)
- Health check path: `/api/health`
- Node: переменная `NODE_VERSION=24`

Frontend (Static Site):

- Root directory: `frontend`
- Build command: `npm ci && npm run build`
- Publish directory: `dist`
- SPA fallback: Redirects/Rewrites → Source `/*`, Destination `/index.html`, Action `Rewrite`
- Node: переменная `NODE_VERSION=24`

## Переменные окружения (только имена; значения задаются в настройках платформы)

Backend (читаются при запуске процесса, runtime):

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `FRONTEND_ORIGIN` — точный адрес frontend без пути и без `/` в конце
- `PORT` — задаёт платформа
- `HOST` — необязательно, по умолчанию `0.0.0.0`

Frontend (build-time, попадают в сборку, поэтому только публичные значения):

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `VITE_API_BASE_URL` — адрес backend без `/api` в конце (пути `/api/...` дописывает сам frontend)

После изменения любой `VITE_` переменной нужна новая сборка frontend (redeploy).
Secret key и `service_role` нигде не используются. Файлы `.env` не входят в Git; образцы: `backend/.env.example`, `frontend/.env.example`.

## Supabase

- Схема и справочники воспроизводятся из SQL-скриптов репозитория (см. раздел «SQL» в README), без демонстрационных личных записей и без ручных вставок в `auth.users`.
- Authentication → URL Configuration:
  - Site URL: `https://library-frontend-d4ym.onrender.com`
  - Redirect URLs: `https://library-frontend-d4ym.onrender.com/**` и `http://localhost:5173/**` (для разработки)

## Локальная контрольная сборка

    cd backend
    npm ci
    npm run typecheck
    npm test
    npm run build
    npm run start:local

    cd ../frontend
    npm ci
    npm run build
    npm run preview

`start:local` читает `backend/.env`. Для `vite preview` (порт 4173) в `backend/.env` временно ставится `FRONTEND_ORIGIN=http://localhost:4173`.
На хостинге `.env` нет, переменные задаются в настройках сервиса.

## Известные ограничения

- Бесплатный Web Service засыпает после 15 минут без запросов, первый запрос после паузы идёт около минуты. Перед показом нужно открыть `/api/health`.
- CORS разрешает один origin (адрес frontend). Для локальной разработки в `backend/.env` указывается `http://localhost:5173`.
- Подтверждение email работает только для адресов, разрешённых в Redirect URLs.
- Изменение, удаление и чтение книг идут напрямую в Supabase под RLS; через Node выполняются создание книги и сводка.

## Сценарий демонстрации

1. Открыть https://web-praktikum.onrender.com/api/health, дождаться `{"status":"ok"}`.
2. В приватном окне открыть публичный frontend и внутренний адрес (`/summary`) напрямую, обновить страницу.
3. Зарегистрироваться (подтвердить email) и войти.
4. Создать книгу, в Network найти POST к `https://web-praktikum.onrender.com/api/books` (201).
5. Перезагрузить страницу, открыть карточку, изменить книгу, применить два фильтра.
6. Открыть «Сводку»: GET `/api/summary` (200), сверить 2–3 числа.
7. Войти вторым аккаунтом: данные отдельные.
8. Удалить книгу, выйти, убедиться, что внутренний адрес требует вход.
9. Повторить основной путь с телефона.