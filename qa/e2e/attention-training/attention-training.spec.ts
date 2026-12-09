import { test, expect, type Page } from "@playwright/test"

/**
 * E2E-тесты тренажёра «Запоминай слова» (/trainings/attention-training/).
 *
 * Игровой цикл: «Начать» → фаза запоминания (30 карточек со словами,
 * таймер 2 минуты) → «Не ждать» → фаза ввода (карточки переворачиваются,
 * в каждой — поле ввода) → «Проверка» → фаза результатов
 * («Правильно: X из 30», пропущенные слова раскрываются) → «Играть снова».
 *
 * Селекторы — по data-testid и aria-label, чтобы не зависеть от реализации стилей.
 */

const PAGE_URL = "/trainings/attention-training/"

const CARDS_COUNT = 30

// Кнопки игровых действий (data-testid)
const button = (page: Page, testId: string) => page.getByTestId(testId)

// Заголовки фаз (h1 игры), тексты слов, поля ввода и раскрытые промахи.
// Уровень и точное совпадение — чтобы селектор не цеплял заголовки
// текстового блока под игрой (там имя тренажёра входит в подзаголовок).
const gameHeading = (page: Page, name: string) =>
  page.getByRole("heading", { name, level: 1, exact: true })
const cardWords = (page: Page) =>
  page.locator("[data-testid='word-card-value']")
const wordInputs = (page: Page) =>
  page.locator("textarea[data-testid='word-input']")
const missedWords = (page: Page) => page.locator("[data-testid='missed-word']")

/**
 * Запускает игру и переводит её в фазу ввода через «Не ждать»
 * (не ждём окончания двухминутного таймера запоминания).
 * Возвращает слова, показанные на карточках в фазе запоминания.
 */
async function startGameAndSkipToInput(page: Page): Promise<string[]> {
  await button(page, "words-start-btn").click()
  await expect(cardWords(page)).toHaveCount(CARDS_COUNT)
  const words = (await cardWords(page).allTextContents()).map((w) => w.trim())
  await button(page, "words-skip-btn").click()
  await expect(wordInputs(page)).toHaveCount(CARDS_COUNT)
  return words
}

test.describe("Тренажёр «Запоминай слова»", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(PAGE_URL)
  })

  test("Старт игры: по кнопке «Начать» показываются 30 карточек со словами и кнопка «Не ждать»", async ({
    page,
  }) => {
    // До старта — фаза idle: заголовок и кнопка «Начать», карточек нет
    await expect(gameHeading(page, "Запоминай слова")).toBeVisible()
    await expect(cardWords(page)).toHaveCount(0)

    // Стартуем — фаза memorizing: 30 непустых слов и возможность не ждать таймер
    await button(page, "words-start-btn").click()
    await expect(cardWords(page)).toHaveCount(CARDS_COUNT)
    const words = (await cardWords(page).allTextContents()).map((w) =>
      w.trim().toLowerCase()
    )
    expect(words.every((w) => w.length > 0)).toBe(true)

    // Регрессионный щит KNOWN-03: в словаре больше нет дубликатов,
    // поэтому и в наборе раунда все слова должны быть различными
    expect(new Set(words).size).toBe(CARDS_COUNT)

    await expect(button(page, "words-skip-btn")).toBeVisible()
  })

  test("Кнопка «Не ждать»: карточки переворачиваются, появляются 30 полей ввода и кнопка «Проверка»", async ({
    page,
  }) => {
    await button(page, "words-start-btn").click()
    await button(page, "words-skip-btn").click()

    // Фаза input: заголовок сменился, у каждой карточки своё поле ввода
    await expect(
      gameHeading(page, "Введи слова, которые запомнил")
    ).toBeVisible()
    await expect(wordInputs(page)).toHaveCount(CARDS_COUNT)
    await expect(wordInputs(page).first()).toHaveAttribute(
      "aria-label",
      "Слово 1"
    )
    await expect(button(page, "words-check-btn")).toBeVisible()
  })

  test("Проверка результатов: введённые верные слова засчитываются, а пропущенные раскрываются на карточках", async ({
    page,
  }) => {
    const words = await startGameAndSkipToInput(page)

    // Вводим первые 5 запомненных слов, остальные оставляем пустыми
    for (let i = 0; i < 5; i++) {
      await wordInputs(page).nth(i).fill(words[i])
    }
    await button(page, "words-check-btn").click()

    // Фаза results: точный счёт «Правильно: 5 из 30»
    await expect(gameHeading(page, "Результат")).toBeVisible()
    await expect(page.getByTestId("words-score")).toContainText(
      /Правильно:\s*5\s*из\s*30/
    )

    // Все 25 неугаданных слов раскрыты на своих карточках
    await expect(missedWords(page)).toHaveCount(CARDS_COUNT - 5)

    // Можно начать новый раунд
    await expect(button(page, "words-restart-btn")).toBeVisible()
  })

  test("Защита раскладки: латиница не попадает в поле ввода и показывается подсказка переключить раскладку", async ({
    page,
  }) => {
    await startGameAndSkipToInput(page)

    // Печатаем латинские буквы — они не принимаются, появляется подсказка
    const first = wordInputs(page).first()
    await first.pressSequentially("abc")
    await expect(first).toHaveValue("")

    // Появляется тост с подсказкой (role=status)
    await expect(page.getByRole("status")).toHaveText(
      "Переключитесь на русскую раскладку"
    )
  })

  test("Кнопка «Играть снова»: после результатов начинается новый раунд с фазы запоминания", async ({
    page,
  }) => {
    // Проходим раунд без единого верного слова и нажимаем «Играть снова»
    await startGameAndSkipToInput(page)
    await button(page, "words-check-btn").click()
    await expect(page.getByTestId("words-score")).toContainText(
      /Правильно:\s*0\s*из\s*30/
    )

    await button(page, "words-restart-btn").click()

    // Снова фаза memorizing: 30 карточек со словами и кнопка «Не ждать»
    await expect(cardWords(page)).toHaveCount(CARDS_COUNT)
    await expect(button(page, "words-skip-btn")).toBeVisible()
  })

  test("Visual regression: стартовый экран (фаза idle) стабилен", async ({
    page,
  }) => {
    // Снапшоты зависят от платформы и шрифтов ОС, поэтому в CI не гоняем
    test.skip(!!process.env.CI, "скриншотные сравнения платформозависимы")

    // Снимаем до старта: текст заголовка, описания и кнопка статичны,
    // случайные слова появляются только после «Начать»
    await expect(page).toHaveScreenshot("words-idle.png", {
      animations: "disabled",
    })
  })
})
