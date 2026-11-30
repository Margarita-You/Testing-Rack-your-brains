# 🧠 Rack Your Brains | Документация и Автотесты

[![Website](https://img.shields.io/badge/Website-rackyourbrains.ru-blue?style=for-the-badge)](https://rackyourbrains.ru/)
[![Issues](https://img.shields.io/badge/Issues-Баг__репорты-orange?style=for-the-badge)](https://github.com/Margarita-You/Testing-Rack-your-brains/issues)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

> **Rack Your Brains** — это платформа с играми для развития памяти, внимания и интеллекта в целом, предназначенная как для детей, так и для взрослых.

Данный репозиторий содержит централизованную  **документацию проекта**, **тестовую документацию**, и **автотесты** для обеспечения высокого качества продукта.

---

## 🚀 Быстрые ссылки

- 🌐 **Официальный сайт:** [rackyourbrains.ru](https://rackyourbrains.ru/)
- 🐛 **Баг-трекер:** Все баги, задачи и улучшения отслеживаются во вкладке [Issues](https://github.com/Margarita-You/Testing-Rack-your-brains/issues) этого репозитория.
- 📂 **Документация:** Подробные спецификации по каждой игре находятся в папке [`docs/`](docs/).

---

## 📚 Документация по играм

Ниже представлены ссылки на подробные спецификации (User Stories, чек-листы, тест-кейсы) для каждой игры проекта. 

| Игра | Описание | Ссылка на документацию |
| :--- | :--- | :--- |
| 🃏 **Слова (Memory Cards)** | Запоминание слов | [`docs/games/words.md`](docs/games/words.md) |
| 🔢 **Числа (Numbers)** | Запоминание чисел | [`docs/games/numbers.md`](docs/games/numbers.md) |


## 📂 Структура репозитория

```text
.
├── docs/                   # Вся проектная и тестовая документация
│   ├── games/              # Спецификации по отдельным играм
│   │   ├── words.md        # Документация игры "Слова"
│   │   └── numbers.md      # Документация игры "Числа"
│   └── guidelines/         # Общие гайдлайны (стиль кода, правила тестирования)
├── tests/                  # Папка с автотестами
│   ├── e2e/                # End-to-End тесты (например, Playwright / Cypress)
│   └── api/                # API тесты
├── .github/                # Шаблоны для Issues и Pull Requests
└── README.md               # Этот файл

text```
---

## 🛠 Тестирование и Автотесты

Этот репозиторий является единым источником правды для QA-инженеров и разработчиков.

### Как запустить автотесты
*(Заполните этот раздел в соответствии с вашим стеком)*
1. Установите зависимости: `npm install`
2. Запустите E2E тесты: `npm run test:e2e`
3. Запустите тесты с формированием отчета: `npm run test:report`

### Процесс работы с багами
1. Проверьте вкладку [Issues](https://github.com/your-username/your-repo-name/issues), нет ли уже такого репорта.
2. Если бага нет, создайте новый Issue, используя шаблон **Bug Report**.
3. Укажите: шаги воспроизведения, фактический и ожидаемый результат, скриншот/видео, окружение (браузер, ОС).

---


## 📞 Контакты

Если у вас есть вопросы, предложения по архитектуре тестов или документации, свяжитесь cо мной по указанному e-mail.

- 📧 **Email:** [margarita.yukina@gmail.com](mailto:margarita.yukina@gmail.com)
- 🌐 **Сайт проекта:** [rackyourbrains.ru](https://rackyourbrains.ru/)

**Сделано с ❤️ для развития интеллекта.**
