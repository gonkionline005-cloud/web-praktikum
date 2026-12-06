# Прогресс

## ЛР 1 — Старт проекта
Создан проект React + TypeScript + Vite в frontend/. Реализован начальный экран темы «Личная библиотека» (заголовок, описание, заглушка списка книг). Проверка типов и сборка (`npm run build`) проходят успешно. Проект опубликован в Git-репозитории.

Коммит: f2c8dd4 Lab 1: create React TypeScript app

## ЛР 2 — Страницы и навигация
Добавлен React Router: список книг, страница подробностей по id, заглушка создания книги, страница неизвестного адреса. Данные (5 демонстрационных книг) вынесены в типизированный массив `src/data/books.ts`. Создан общий layout с навигацией (`src/app/AppLayout.tsx`). Проверены сценарии: пустой список, отсутствующая запись, неизвестный путь, прямое открытие карточки, узкий экран, навигация с клавиатуры и кнопками браузера. Сборка и preview проходят без ошибок.

Коммит: ae779bd Lab 2: add pages and navigation

## ЛР 3. Формы и локальное состояние
Сделано: общее состояние в App, BookForm, создание/редактирование/удаление,
валидация (название 3–100, автор обязателен, оценка 1–5 или не задана),
фильтр по статусу, пояснение о временном хранении в layout.

Проверка: сценарии 1–9 из методички (создание, изменение, отмена, ошибки
валидации, фильтр, удаление, пустой список, редактирование разных книг, обновление страницы). Проверено: npm run build, npm run preview.

## ЛР 3 — Формы и локальное состояние

Добавлен локальный CRUD книг: создание, редактирование и удаление через общую форму `BookForm`, общий список хранится в `App`. Валидация: название 3–100 символов, автор обязателен, оценка от 1 до 5 или не задана. Добавлен фильтр по статусу чтения со сбросом и пояснение о временном хранении данных.

Коммит: 6d3b801 Lab 3: add local forms and CRUD

## ЛР 4 — Справочник жанров по HTTP

Справочник жанров лежит в `frontend/public/demo/genres.json` и запрашивается через `fetch` в `src/services/genres.ts` с проверкой `response.ok`, структуры ответа и уникальности `id`. Хук `src/hooks/useGenres.ts` даёт состояния loading, error, success. Форма `BookForm` использует `select` вместо свободного ввода, блокирует сохранение без выбранного жанра, кнопка «Повторить» сохраняет черновик.

Шаги проверки: создание и редактирование с выбором жанра; медленная сеть; Offline → Online и «Повторить» без потери названия; неверный путь к файлу; пустой массив `[]`; объект вместо массива, числовой `id`, повторяющийся `id`; уход со страницы во время загрузки; `npm run build` и `npm run preview`.

Коммит: 40be66d Lab 4: load reference data over HTTP

## ЛР 5. Схема данных и справочник в Supabase

Таблицы: `genres` (публичный справочник, PK `id`, чтение для anon и authenticated), `books` (личные записи, PK `id`, `owner_id` → `auth.users`, `genre_id` → `genres.id`; RLS включён, прав для клиентских ролей нет).

Порядок применения: 1) `supabase/migrations/202610250001_initial_schema.sql`, 2) `supabase/seed.sql` в SQL Editor.

Проверка: запрос к Supabase в Network; пустой справочник и восстановление seed с кнопкой «Обновить справочник»; запрет insert в `genres` и select из `books` из браузера (ошибка 401 / 42501); CRUD и фильтр ЛР 3; `npm run build` и `npm run preview`.

Коммит: 221386a Lab 5: add Supabase schema and reference data

## ЛР 6 — Supabase Auth и личные записи

Auth: провайдер Email включён, Confirm email включено, Site URL и Redirect URLs `http://localhost:5173`.

Сделано: регистрация, вход и выход; защищённые маршруты (`RequireAuth`); книги перенесены из состояния `App` в таблицу `books` (`src/services/books.ts`); файл с демонстрационными книгами удалён. Доступ: `genres` читают все, `books` читает и меняет только владелец (4 политики RLS по `owner_id = auth.uid()`).

Порядок применения SQL (SQL Editor): 1) `202610250001_initial_schema.sql`, 2) `seed.sql`, 3) `202610260001_books_owner_policies.sql`.

Проверка: вход и выход; книги сохраняются после обновления страницы; под вторым аккаунтом чужих книг не видно; запросы к чужим данным из консоли отклонены; `npm run build` и `npm run preview`.

- Email/password: включен
- Confirm email: включено
- Site URL / Redirect URLs: http://localhost:5173

Коммит: 4c530e2 (HEAD -> main, origin/main, origin/HEAD) Lab 6: add auth and persistent personal records

## ЛР 7 — Полный CRUD, связи и поиск

Сущность `books`, связанная таблица `genres` (публичный справочник). FK `books.genre_id → genres.id` с `on update cascade on delete restrict`: жанр, который используется, удалить нельзя. Добавлены индексы `books_owner_status_idx (owner_id, status)` и `books_genre_id_idx (genre_id)`.

Книга и жанр читаются одним запросом `select ..., genres(id, name)` в `src/services/books.ts`, там же преобразование snake_case в типы интерфейса. Фильтры (`BookFilters`): текст по названию (`ilike`), статус и жанр передаются в запрос Supabase; панель `BookFiltersForm` применяет их по кнопке, «Сбросить» возвращает пустые значения. Различаются состояния: загрузка, ошибка с повтором, «книг пока нет» и «совпадений нет». Карточка и редактирование загружают книгу по id (`useBook`), список — `useBooks`.

При сетевой ошибке форма сохраняет введённые значения, кнопка блокируется на время запроса.

Порядок применения SQL: 1) `202610250001_initial_schema.sql`, 2) `seed.sql`, 3) `202610260001_books_owner_policies.sql`, 4) `202611140001_books_genre_fk_and_indexes.sql`.

Проверка: создание книг с разными статусами и жанрами; фильтр по тексту, по статусу, их сочетание; «совпадений нет» и сброс; обновление после редактирования и перезагрузка страницы; Offline при сохранении; двойной клик «Сохранить»; удаление жанра в SQL Editor даёт ошибку restrict; второй аккаунт не видит и не меняет чужие записи; `npm run build` и `npm run preview`.

Коммит: 16065e0 Lab 7: complete database workflow and filters

## Лабораторная работа 8. Backend и API-сводка

Что сделано:
- создан backend на Express + TypeScript (папка `backend`);
- маршрут `GET /api/health` проверяет, что сервер работает;
- маршрут `POST /api/summary/books` принимает список книг и возвращает сводку: всего книг, прочитано, средняя оценка;
- расчёт вынесен в отдельную функцию `calculateBookSummary` (`backend/src/summary.ts`), проверка тела запроса — в `backend/src/parser.ts`;
- ошибки возвращаются в едином формате `{ "error": { "code", "message" } }`, коды 400, 404, 500;
- на frontend добавлена страница «Сводка» (`SummaryPage.tsx`, `services/summary.ts`), адрес API берётся из `VITE_API_BASE_URL`;
- написаны тесты (`npm test` в `backend`), описание API — в `docs/api.md`.

Как проверить: запустить backend (`npm run dev` в `backend`) и frontend, открыть «Сводка» и нажать «Рассчитать»; при выключенном backend показывается сообщение об ошибке.

Коммит: 2f53421

## Лабораторная работа 9. React, Node и Supabase в одном сценарии

Что сделано:
- frontend передаёт access token текущей сессии в заголовке `Authorization: Bearer ...` (`services/api.ts`);
- backend проверяет пользователя через Supabase Auth `getUser(token)` (`auth.ts`), `user.id` берёт только оттуда;
- запросы к базе идут отдельным клиентом на каждый запрос с токеном пользователя (`supabase.ts`), поэтому работает RLS; secret key и service_role не используются;
- `POST /api/books` создаёт книгу через Node (ответ 201), владелец берётся из токена, `owner_id` в теле не принимается (`validation.ts`);
- `GET /api/summary` читает книги пользователя из Supabase страницами по 500 строк и считает сводку той же функцией `calculateBookSummary`; временный `POST /api/summary/:kind` из ЛР8 удалён;
- ошибки в едином формате: 400, 401, 404, 409, 413, 500 (`supabaseErrors.ts`);
- при 401 frontend пишет, что сессия истекла, и предлагает войти снова; черновик остаётся в форме;
- чтение, изменение и удаление книг остаются напрямую в Supabase под RLS.

Проверено (сценарий двух аккаунтов):
1. Без токена запросы дают 401.
2. Аккаунт A создал книгу через интерфейс, в Network виден POST к Node (201), строка появилась в Supabase.
3. Сводка A считается по его данным.
4. Аккаунт B создал свою книгу, его сводка отдельная.
5. Проверка `owner_id` в теле запроса покрыта тестом.

Коммит: 603dac3 Lab 9: connect Node API to Supabase

## ЛР10. Публикация full-stack приложения

- backend: `PORT` проверяется, сервер слушает `0.0.0.0`, `FRONTEND_ORIGIN` обязательна и проверяется как точный origin, CORS пропускает preflight с `Authorization`;
- `npm start` запускает `node dist/index.js` без tsx и без `.env`, `npm run start:local` читает `backend/.env`;
- backend опубликован на Render как Web Service: https://web-praktikum.onrender.com (`/api/health` → `{"status":"ok"}`);
- frontend опубликован на Render как Static Site: https://library-frontend-d4ym.onrender.com, три `VITE_` переменные заданы в настройках сборки, SPA fallback `/*` → `/index.html`;
- Supabase Auth: Site URL и redirect URL настроены на публичный frontend;
- проверка в приватном окне и с телефона: регистрация, вход, создание через Node (201), обновление страницы, изменение, фильтры, сводка (200), второй аккаунт, удаление, выход;
- secret key и `service_role` не используются, в репозитории и в сборке их нет;
- коммит: a08d508 (HEAD -> main, origin/main, origin/HEAD) Lab 10: deploy full-stack application