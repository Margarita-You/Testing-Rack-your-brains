# 🧠 Rack Your Brains | Документация и Автотесты

[![Website](https://img.shields.io/badge/Website-rackyourbrains.ru-blue?style=for-the-badge)](https://rackyourbrains.ru/)
[![Issues](https://img.shields.io/badge/Issues-Баг__репорты-orange?style=for-the-badge)](https://github.com/Margarita-You/Testing-Rack-your-brains/issues)

> **Rack Your Brains** — это платформа с играми для развития памяти, внимания и интеллекта в целом, предназначенная как для детей, так и для взрослых.

Данный репозиторий содержит централизованную  **документацию проекта**, **тестовую документацию**, и **автотесты** для обеспечения высокого качества продукта.

---

## 🚀 Быстрые ссылки

- 🌐 **Официальный сайт:** [rackyourbrains.ru](https://rackyourbrains.ru/)
- 🐛 **Баг-трекер:** Все баги, задачи и улучшения отслеживаются во вкладке [Issues](https://github.com/Margarita-You/Testing-Rack-your-brains/issues) этого репозитория.
- 📂 **Документация:** спецификация продукта — в папке [`docs/`](docs/), тестовая документация и автотесты — в [`qa/`](qa/).

---

## 📚 Документация по играм

Ниже представлены ссылки на подробные спецификации (User Stories, чек-листы, тест-кейсы) для каждой игры проекта.

| Игра | Описание | Ссылка на документацию |
| :--- | :--- | :--- |
| 🃏 **Запоминай слова** | Запоминание слов: внимание и концентрация | [Требования](docs/user-stories/epic-04-attention-training.md) · [Тест-кейсы](qa/test-cases/TC-04-attention-training.md) |
| 🔢 **Запоминай числа** | Запоминание чисел: рабочая память | [Требования](docs/user-stories/epic-03-memory-training.md) · [Тест-кейсы](qa/test-cases/TC-03-memory-training.md) |

Полный состав требований — в [docs/README.md](docs/README.md), покрытие требований тестами — в [матрице трассируемости](docs/05-traceability-matrix.md).


## 📂 Структура репозитория

```text
.
├── docs/                   # Документация продукта (спецификация)
│   ├── README.md           # Навигация, идентификаторы, правила поддержки документации
│   ├── 01-product-overview.md  # Продукт, аудитория, карта сайта, глоссарий
│   ├── user-stories/       # EPIC-01…EPIC-06: требования в формате User Stories
│   ├── 03-non-functional-requirements.md  # Адаптивность, a11y, SEO, производительность
│   ├── 04-known-limitations.md  # Реестр известных ограничений (KNOWN-01…)
│   └── 05-traceability-matrix.md  # Требование → тест-кейс → e2e
├── qa/                     # Тестовая документация и автотесты
│   ├── README.md           # Правила тестирования, окружение, форматы кейсов и дефектов
│   ├── test-cases/         # TC-01…TC-07: ручные тест-кейсы
│   ├── checklists/         # CL-01…CL-06: быстрые регрессионные проверки
│   └── e2e/                # Playwright-тесты: smoke и оба тренажёра
├── .github/workflows/      # CI: прогон e2e на push/PR в master
├── playwright.config.ts    # Конфигурация Playwright (тесты идут против прода)
├── package.json            # Зависимости (@playwright/test)
└── README.md               # Этот файл
```

---

## 🛠 Тестирование и Автотесты

Этот репозиторий является единым источником правды для QA-инженеров и разработчиков.

### Как запустить автотесты
1. Установите зависимости: `npm install`
2. Установите браузеры Playwright (один раз): `npx playwright install chromium`
3. Запустите E2E тесты: `npx playwright test`
4. Откройте HTML-отчёт: `npx playwright show-report`

Тесты выполняются против прода <https://rackyourbrains.ru/> — адрес задан в
`playwright.config.ts`. CI прогоняет тот же набор на push/PR в `master`.

### Процесс работы с багами
1. Проверьте вкладку [Issues](https://github.com/Margarita-You/Testing-Rack-your-brains/issues), нет ли уже такого репорта.
2. Если бага нет, создайте новый Issue, используя шаблон **Bug Report**.
3. Укажите: шаги воспроизведения, фактический и ожидаемый результат, скриншот/видео, окружение (браузер, ОС). Формат оформления дефекта — в [qa/README.md](qa/README.md).

---


## 📞 Контакты

Если у вас есть вопросы, предложения по архитектуре тестов или документации, свяжитесь cо мной по указанному e-mail.

- 📧 **Email:** [margarita.yukina@gmail.com](mailto:margarita.yukina@gmail.com)
- 🌐 **Сайт проекта:** [rackyourbrains.ru](https://rackyourbrains.ru/)

**Сделано с ❤️ для развития интеллекта.**
