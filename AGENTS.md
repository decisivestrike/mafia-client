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

- TypeScript 6
- oxlint / oxfmt

**Инфраструктура:**

- npm
- TurboPack

## Архитектура

Слоистая архитектура: основная единица — фича (пользовательский сценарий),
а сущность владеет своими фичами. Слои сверху вниз:

- **`app/`** — маршрутизация Next.js App Router. Только роутинг: `page.tsx`
  реэкспортирует страницу из `screens/`, `layout.tsx` собирает каркас
  маршрута. Группировка маршрутов через `(группа)`: `(nav)`, `(raw)`,
  `(auth)`. Файлы: `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`,
  `not-found.tsx`. `src/proxy.ts` — защита приватных маршрутов.
- **`screens/`** — страницы приложения: одна директория на страницу
  (`PascalCase/index.tsx` и `kebab-case.module.css` рядом). Только композиция
  фич и сущностей; страниц внутри фич нет. Пример: `src/screens/ProfilePage/`.
- **`features/`** — всё, что является пользовательским сценарием, — фича
  (`auth/`, `navbar/`, `settings/`, `theme/`, `toast/`). Внутри: `api/`,
  `components/`, `hooks/`, `model/` (включая `schemas/`), `providers/`.
  Публичный API через `index.ts`. Пример: `src/features/auth/`.
- **`entities/`** — сущность: её модель, API, компоненты и, главное, её фичи.
  Фичи сущности лежат в `entities/<entity>/features/<feature>/` и устроены так
  же, как обычные фичи. Внутри сущности: `api/`, `model/`, `components/`,
  `stores/`, `features/`. Пример: `src/entities/user/`, `src/entities/game/`.
  Публичный API фичи — её `index.ts`; снаружи фича импортируется только как
  `@/entities/<entity>/features/<feature>`.
- **`setup/`** — инициализация приложения: `config/`, `providers/`, `styles/`,
  `globals.css`. Относится напрямую к приложению и никогда не является фичей.
- **`shared/`** — общие переиспользуемые вещи без знания о бизнесе:
  `components/` (UI-кит), `lib/` (хуки, формы, утилиты), `api/` (клиент,
  токены, ошибки), `config/`, `env.ts`.

Направление импортов: `app → screens → features → entities → shared`. Любая
фича может использовать любую другую фичу — отдельную
(`@/features/<feature>`) или привязанную к сущности
(`@/entities/<entity>/features/<feature>`) — независимо от того, где она
расположена. Импорт — только через публичный API фичи (`index.ts`);
`shared` не импортирует ничего из верхних слоёв.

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
  или в `shared/components/`.

### UI-кит

- `@base-ui/react` импортируется только внутри `src/shared/components/`.
  В остальных местах (`app/`, `features/`, `entities/`, `setup/`) примитивы
  берутся из обёрток UI-кита по прямому пути: `@/shared/components/Button`.
- Нет нужного примитива — сначала создаётся обёртка
  `src/shared/components/<Name>/` (`index.tsx` и стили), затем она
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
  как публичный API фичи: `@/features/<feature>`,
  `@/entities/<entity>/features/<feature>`. Корень сущности
  (`@/entities/<entity>`) — только её модель и компоненты, общие для фич.
- У каждой фичи есть `index.ts` — её публичный API. Снаружи (другие слайсы и
  `screens/`) фича импортируется только через него.
- Внутри слайса (фичи, сущности, `shared/`) импорт идёт напрямую из папки
  модуля: `@/shared/components/Button`, `@/entities/game/api/get-all`.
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

- После изменений: `npx oxlint --fix`, затем `npx oxfmt`.
- Перед завершением: `npx oxlint --deny-warnings --format=agent`.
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
