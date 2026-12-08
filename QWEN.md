# QWEN.md — контекст проекта для Qwen Code

## Обзор проекта

**testing-brain-train** — QA-репозиторий для внешнего продукта [Rack Your Brains](https://rackyourbrains.ru/) (платформа игр-тренажёров памяти и внимания; сам сайт на Next.js в этом репозитории **не содержится**).

Репозиторий хранит:

- **Тестовую документацию** (`qa/`) — 67 тест-кейсов и 6 чек-листов ручного тестирования;
- **Документацию продукта** (`docs/`) — спецификации игр (User Stories, чек-листы, тест-кейсы);
- **Конфигурацию автотестов** Playwright (`playwright.config.ts`, `.github/workflows/playwright.yml`).

Вся документация ведётся **на русском языке**. Приоритеты кейсов: P1 (критичные, гоняются при каждом изменении), P2 (заметная функциональность), P3 (косметика).

## Структура

```text
.
├── qa/                          # Тестовая документация (единый источник правды для QA)
│   ├── README.md                # Правила тестирования, окружение, форматы кейсов и дефектов
│   ├── test-cases/              # TC-01…TC-07: навигация, каталог, тренажёры, SEO, a11y
│   └── checklists/              # CL-01…CL-06: быстрые регрессионные проверки
├── docs/
│   └── words.md                 # Спецификация игры «Слова» (US, чек-листы, TC)
├── playwright.config.ts         # testDir: ./qa/e2e, baseURL: https://rackyourbrains.ru/
├── .github/workflows/playwright.yml  # CI: npx playwright test на push/PR в master
└── package.json                 # devDependencies: @playwright/test, @types/node
```

## Команды

```bash
npm install                        # установка зависимостей
npx playwright install chromium    # один раз после установки зависимостей
npx playwright test                # запуск e2e-тестов
npx playwright show-report         # просмотр HTML-отчёта (playwright-report/)
```

CI (GitHub Actions, `master`): `npm ci` → `npx playwright install --with-deps` → `npx playwright test`, отчёт загружается как артефакт.

### ⚠️ Известные несоответствия (проверено 08.12.2026)

- В `package.json` **нет scripts** — команды `npm run test:e2e` / `npm run build:dev`, упомянутые в README и `qa/README.md`, не работают. Используйте `npx playwright test`.
- Папка `qa/e2e/` (testDir в конфиге) **не существует** — `.spec.ts`-файлов в репозитории пока нет; документация ссылается на будущие тесты (`e2e/smoke/`, `e2e/memory-training/`, `e2e/attention-training/`).
- Корневой README ссылается на несуществующие `docs/games/words.md`, `docs/games/numbers.md`; фактически есть только `docs/words.md`.
- `qa/README.md` и тест-кейсы ссылаются на отсутствующие в репозитории файлы: `docs/04-known-limitations.md`, `docs/05-traceability-matrix.md`, `docs/03-non-functional-requirements.md`, `docs/user-stories/`.

## Конфигурация Playwright

- `testDir: './qa/e2e'`, `baseURL: 'https://rackyourbrains.ru/'`
- Проекты: chromium, firefox, webkit (мобильные viewport'ы закомментированы)
- `fullyParallel: true`; в CI: `retries: 2`, `workers: 1`, `forbidOnly`
- Reporter: `html`; `trace: 'on-first-retry'`, `screenshot: 'only-on-failure'`
- Скриншотные тесты должны пропускаться в CI (`test.skip(!!process.env.CI)`) — базлайны платформозависимы, лежат в `e2e/**/*-snapshots/` и коммитятся.

## Продукт: что тестируем

Два тренажёра:

| Тренажёр | Страница | Фазы игры (по коду) |
| --- | --- | --- |
| «Запоминай числа» (memory-training) | `/trainings/memory-training/` | `new → waiting → playing → results` |
| «Запоминай слова» (attention-training) | `/trainings/attention-training/` | `idle → memorizing → input → results` |

Тренажёр слов: 30 случайных слов из словаря (737 слов), 120 секунд на запоминание, проверка без учёта порядка и регистра, дубликаты засчитываются один раз, есть защита русской раскладки и кнопка «Не ждать».

## Правила тестирования и конвенции (из qa/README.md)

1. **Тесты не зависят от случайных данных.** Числа и слова генерируются случайно — в тестах/кейсах они читаются с экрана; никогда не закладывать конкретное число или слово.
2. **Один раунд = одна проверка.** Для следующего сценария — новая игра.
3. Использовать `data-testid` из кейсов (например, `words-start-btn`, `words-skip-btn`, `word-card-value`).
4. Не ждать таймеры, где не требуется: кнопка «Не ждать» сразу переводит игру в фазу ввода.
5. Ошибки JavaScript в консоли — дефект, даже если UI выглядит рабочим (в e2e использовать `page.on("console")`).
6. Скриншоты — только детерминированных экранов (стартовые); экраны со случайными данными для визуального сравнения не пригодны.
7. Возможны флаки в dev-режиме Next.js («Fast Refresh had to perform a full reload») — повторный прогон обычно зелёный.

### Формат документации

- **Тест-кейс:** `### TC-XXX-NN — Название` + таблица полей (Приоритет, Тип, Требование, Автоматизация 🤖/👤, Предусловия) + шаги таблицей «№ · Действие · Ожидаемый результат» + постусловия. Формат описан в `qa/README.md`.
- **Чек-лист:** GitHub task list (`- [ ]` / `- [x]`), в конце — таблица «Замечания» и подпись (кто, дата, стенд, браузер).
- **Статусы:** ✅ Passed · ❌ Failed · ⚠️ Known issue (новый дефект не заводится) · ⛔ Blocked · ⏭️ Skipped.
- Расхождения реализации с требованиями помечаются ⚠️ со ссылкой на `KNOWN-NN` в реестре известных ограничений.
- **Дефект:** заголовок, окружение, нумерованные шаги, ожидалось (со ссылкой на TC/US), фактически, вложения, проверка на соответствие KNOWN-NN.

## Стиль работы

- Документацию и комментарии писать на русском языке, следуя существующим форматам `qa/`.
- Новые e2e-тесты размещать в `qa/e2e/` согласно структуре из `qa/README.md` (`smoke/`, `memory-training/`, `attention-training/`), в связке с ID тест-кейсов.
- Ветки/PR — в `master`; падение e2e в CI блокирует публикацию продукта.
