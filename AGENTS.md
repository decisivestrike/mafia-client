# Mafia

Браузерный клиент для игры "Мафия". Next.js 16 + React 19, TypeScript.

## Технологии

**Фреймворки и библиотеки:**

- Next.js 16 (App Router), React 19
- @base-ui/react
- TanStack React Query
- Zod
- next-themes
- Jotai

**Инструменты:**

- TypeScript 7
- tsrs (type-aware backend для oxlint)
- oxlint / oxfmt

**Инфраструктура:**

- npm
- TurboPack

## Архитектура

Слоистая архитектура: основная единица — фича (пользовательский сценарий),
а сущности её используют. Слои сверху вниз:

- **`app/`** — корневая директория маршрутизации Next.js App Router (вне
  `src/`). Только роутинг: `page.tsx` реэкспортирует страницу из `_pages/`,
  `layout.tsx` собирает каркас маршрута. Группировка маршрутов через
  `(группа)`: `(nav)`, `(raw)`, `(auth)`. Файлы: `page.tsx`, `layout.tsx`,
  `loading.tsx`, `error.tsx`, `global-error.tsx`, `not-found.tsx`.
  `proxy.ts` в корне проекта — защита приватных маршрутов.
- **`src/_app/`** — app-слой FSD: всё, что запускает приложение, — `config/`,
  `providers/`, `styles/`, `globals.css`. Сюда же относятся корневой `app/` и
  `proxy.ts`. Импортируется только из корневого `app/`; `_app` может
  использовать любой слой.
- **`src/_pages/`** — pages-слой FSD: срез — одна директория в `kebab-case`
  (`game/`, `lobby-creation/`, `profile-edit/`) с `index.tsx` и CSS-модулем
  `kebab-case.module.css` рядом. Внутри — именованный экспорт в `PascalCase`
  (`GamePage`, `LobbyCreationPage`). Только композиция фич и сущностей;
  страниц внутри фич нет. Пример: `src/_pages/profile/`.
- **`features/`** — всё, что является пользовательским сценарием, — фича
  (`auth/`, `game-room/`, `lobbies-list/`, `lobby-creation/`, `lobby-room/`,
  `navbar/`, `room-eventloop/`, `settings/`, `theme/`, `toast/`,
  `user-profile/`). Внутри: `api/`, `components/`, `hooks/`, `model/`
  (включая `schemas/`), `providers/`. Публичный API через `index.ts`.
  Пример: `src/features/auth/`.
- **`entities/`** — сущность: её модель, API, компоненты и сторы. Фич внутри
  сущности нет: пользовательские сценарии живут в `features/`. Внутри
  сущности: `api/`, `model/`, `components/`, `stores/`. Пример:
  `src/entities/user/`, `src/entities/game/`. Публичный API — её `index.ts`.
- **`shared/`** — общие переиспользуемые вещи без знания о бизнесе:
  `ui/` (UI-кит), `lib/` (хуки, формы, утилиты), `api/` (клиент,
  токены, ошибки), `config/`, `env.ts`.

Направление импортов: `app → _pages → features → entities → shared`. Любая
фича может использовать любую другую фичу (`@/features/<feature>`) —
независимо от того, где она расположена. Импорт — только через публичный API
фичи (`index.ts`); `shared` не импортирует ничего из верхних слоёв. `_app` —
инфраструктура приложения: её импортирует только корневой `app/`, сама она
может использовать любой слой.

## Компоненты

Каждый компонент — директория `PascalCase/` с файлом `index.tsx` и одноимённым
CSS-модулем в kebab-case. Вложенные компоненты лежат внутри директории родителя
по тому же принципу:

```text
MyComponent/
├── InnerComponent/
│   ├── index.tsx
│   └── inner-component.module.css
├── index.tsx
└── my-component.module.css
```

- Файл компонента всегда `index.tsx`; отдельные файлы `MyComponent.tsx` не
  создаются.
- Стили родителя — `my-component.module.css`, вложенного —
  `inner-component.module.css`; вложенный компонент не импортирует стили
  родителя.
- Вложенность отражает структурную декомпозицию. Если компонент
  переиспользуется вне родителя, он переносится в `components/` своего слайса
  или в `shared/ui/`.

### UI-кит

- `@base-ui/react` импортируется только внутри `src/shared/ui/`.
  В остальных местах (`app/`, `_app/`, `features/`, `entities/`) примитивы
  берутся из обёрток UI-кита по прямому пути: `@/shared/ui/Button`.
- Нет нужного примитива — сначала создаётся обёртка
  `src/shared/ui/<Name>/` (`index.tsx` и стили), затем она
  используется. Обходить правило прямым импортом нельзя.
- Внутри обёрток base-ui подключается подпутями (`@base-ui/react/button`),
  а не корневым импортом: меньше модулей в графе dev-сборки.

## Паттерны кода

- Клиентские компоненты: `'use client'` в начале.
- API-функции возвращают `SomeData | ApiError`, где `SomeData` — тип данных конкретной ручки. `ApiError = { details: string }`.
- `export default` — только там, где этого требует Next.js (`page.tsx`,
  `layout.tsx`, `loading.tsx`, `error.tsx`, `global-error.tsx`,
  `not-found.tsx`). Всё остальное — именованные `export`, включая компоненты.
- Импорты — именованные, кроме Next.js convention (например, `import Link from 'next/link'`).
- `index.ts` в папках — только реэкспорты. Для default экспортов: `export { default as Name }`, для именованных: `export { Name }`.
- Barrel-импорт (`index.ts`, реэкспортирующий другие модули) допустим только
  как публичный API фичи: `@/features/<feature>`. Корень сущности
  (`@/entities/<entity>`) — только её модель и компоненты, общие для фич.
- У каждой фичи есть `index.ts` — её публичный API. Снаружи (другие слайсы и
  `_pages/`) фича импортируется только через него.
- Внутри слайса (фичи, сущности, `shared/`) импорт идёт напрямую из папки
  модуля: `@/shared/ui/Button`, `@/entities/user/api/get-profile-info`.
  Вглубь чужой фичи (`.../features/<feature>/components/...`) лезть нельзя.
- Barrel должен быть тонким: без `export *`, только то, что используется
  снаружи. Типы в barrel бесплатны (`import type` стирается), ограничение
  касается значений. Широкий barrel замедляет dev-сборку и HMR и удерживает
  CSS неиспользуемых компонентов.
- Barrel не смешивает клиентский и серверный код.
- Стиль: single quotes, точка с запятой, trailing comma везде, явный `type` для импортов типов (`import type { ... }`).
- Максимальная ширина строки: 85 символов.
- Минимальный размер шрифта — 10px (`0.625rem`).

## Тосты

- У каждого тоста есть `id` — короткий kebab-case идентификатор сценария
  (`network-error`, `cant-start-game`, `avatar-uploaded`). Добавление тоста
  с существующим `id` обновляет его на месте и перезапускает автоскрытие,
  поэтому повторные ошибки не плодят копии.
- Вызов: `toastManager.add({ id, title, description })`; для автоскрываемых
  уведомлений — ещё `timeout` (обычно `4000`).

## Линтинг и форматирование

- После изменений: `npm run lint:fix`, затем `npx oxfmt`.
- Перед завершением: `npm run lint -- --deny-warnings --format=agent`.
- `npm run lint` запускает oxlint с `tsrs-lint` (type-aware и type-check).
- Проверка CSS-модулей: `npm run tsc-cm` (`tsc -p tsconfig.cm.json
  --runExternalCode`, конфиг `tsconfig.cm.json`). Через content mapper
  `css-modules-content-mapper` проверяет, что импорты классов из
  `*.module.css` (`styles.<className>`) соответствуют классам, объявленным в
  модуле. Маппер вынесен в отдельный `tsconfig.cm.json`, чтобы не ломать
  VS Code и `tsconfig.json`.
- Конфиги: `.oxlintrc.json` (включая type-aware), `.oxfmtrc.json`.

## Тестирование

**Фреймворки:**

- **Vitest** — модульное и интеграционное тестирование серверных и клиентских
  компонентов, хуков, утилит, моделей и API.
- **Playwright** — сквозное (e2e) тестирование UI, пользовательских сценариев и
  кросс-браузерной совместимости.

**Структура тестов:**

- Тесты Vitest располагаются рядом с тестируемым модулем.
- E2E-тесты Playwright — в `tests/` в корне проекта.

**Команды:**

- `npm run test` — запуск Vitest (unit/integration).
- `npm run test:e2e` — запуск Playwright (e2e).

## Коммиты

Conventional Commits. Пример: `feat(auth): add login form validation`.
