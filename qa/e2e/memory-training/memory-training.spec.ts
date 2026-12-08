import { test, expect, type Page } from "@playwright/test"

/**
 * E2E-тесты тренажёра «Запоминай числа» (/trainings/memory-training/).
 *
 * Игровой цикл: «Новая игра» → показ чисел на карточках (фаза waiting)
 * → «Перевернуть» → ввод чисел по памяти (фаза playing) → «Проверить»
 * → результаты: верные поля подсвечиваются классом valid, при идеальном
 * результате кнопка старта меняется на «Продолжить».
 *
 * Тесты опираются на уровень 1 из конфигурации (3 карточки, числа из 1 цифры).
 * Селекторы — по data-testid и id кнопок, чтобы не зависеть от хешей CSS Modules.
 */

const PAGE_URL = "/trainings/memory-training/"

// Кнопки управления игрой (в компоненте GameControls заданы id)
const startBtn = (page: Page) => page.locator("#startBtn")
const hideBtn = (page: Page) => page.locator("#hideBtn")
const checkBtn = (page: Page) => page.locator("#checkBtn")

// Поля ввода цифр и обратные стороны карточек с числами
const numberInputs = (page: Page) =>
  page.locator("[data-testid='number-input']")
const cardValues = (page: Page) =>
  page.locator("[data-testid='number-card-value']")
const validInputs = (page: Page) =>
  page.locator("input[data-testid='number-input'][class*='valid']")

/**
 * Выполняет игровой раунд до фазы ввода: старт → чтение показанных чисел
 * → переворот карточек. Возвращает числа, которые нужно запомнить.
 */
async function startRoundAndReadNumbers(page: Page): Promise<string[]> {
  await startBtn(page).click()
  await expect(hideBtn(page)).toBeEnabled()
  const numbers = (await cardValues(page).allTextContents()).map((t) =>
    t.trim()
  )
  await hideBtn(page).click()
  await expect(numberInputs(page).first()).toBeEnabled()
  return numbers
}

test.describe("Тренажёр «Запоминай числа»", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(PAGE_URL)
  })

  test("Исходное состояние: до старта игры «Перевернуть» и «Проверить» заблокированы, поля ввода отключены", async ({
    page,
  }) => {
    // Кнопка старта доступна, остальные две — нет (нет фазы waiting/playing)
    await expect(startBtn(page)).toBeEnabled()
    await expect(hideBtn(page)).toBeDisabled()
    await expect(checkBtn(page)).toBeDisabled()

    // Уровень 1: три поля ввода, все отключены до начала игры
    const inputs = numberInputs(page)
    await expect(inputs).toHaveCount(3)
    for (let i = 0; i < 3; i++) {
      await expect(inputs.nth(i)).toBeDisabled()
    }
  })

  test("Успешный раунд: числа запоминаются, вводятся верно и после «Проверить» все поля подсвечиваются как правильные", async ({
    page,
  }) => {
    // Стартуем раунд и «запоминаем» показанные числа
    const numbers = await startRoundAndReadNumbers(page)
    expect(numbers).toHaveLength(3)
    expect(numbers.every((n) => /^\d$/.test(n))).toBe(true)

    // Вводим запомненные числа — кнопка «Проверить» становится активной
    const inputs = numberInputs(page)
    for (let i = 0; i < numbers.length; i++) {
      await inputs.nth(i).fill(numbers[i])
    }
    await expect(checkBtn(page)).toBeEnabled()
    await checkBtn(page).click()

    // Идеальный результат: все 3 поля отмечены классом valid
    await expect(validInputs(page)).toHaveCount(3)

    // После идеального результата кнопка старта предлагает «Продолжить»
    await expect(startBtn(page)).toHaveText("Продолжить")
  })

  test("Ошибка в раунде: при неверных числах поля не подсвечиваются как правильные и серия побед не засчитывается", async ({
    page,
  }) => {
    const numbers = await startRoundAndReadNumbers(page)

    // Вводим заведомо неверные цифры (отличающиеся от показанных)
    const wrong = numbers.map((n) => (n === "1" ? "2" : "1"))
    const inputs = numberInputs(page)
    for (let i = 0; i < wrong.length; i++) {
      await inputs.nth(i).fill(wrong[i])
    }
    await checkBtn(page).click()

    // Ни одно поле не отмечено как правильное
    await expect(validInputs(page)).toHaveCount(0)

    // Результат неидеальный — кнопка остаётся «Новая игра» (не «Продолжить»)
    await expect(startBtn(page)).toHaveText("Новая игра")
  })

  test("Фильтрация ввода: поля принимают только цифры, лишние символы игнорируются, длина ограничена разрядностью", async ({
    page,
  }) => {
    await startRoundAndReadNumbers(page)
    const first = numberInputs(page).first()

    // Буквы отклоняются фильтром /^\d+$/ — поле остаётся пустым
    await first.pressSequentially("abc")
    await expect(first).toHaveValue("")

    // Уровень 1: maxLength = 1 цифра, второй символ не попадает в поле
    await first.pressSequentially("12")
    await expect(first).toHaveValue("1")
  })

  test("Автоперевод фокуса: после заполнения поля фокус перелетает на следующее", async ({
    page,
  }) => {
    await startRoundAndReadNumbers(page)
    const inputs = numberInputs(page)

    // Вводим одну цифру в первое поле — фокус автоматически переходит
    // на второе (логика хука useFocusTransfer)
    await inputs.first().click()
    await page.keyboard.press("5")
    await expect(inputs.nth(1)).toBeFocused()
  })

  test("Visual regression: стартовый экран тренажёра стабилен", async ({
    page,
  }) => {
    // Снапшоты зависят от платформы и шрифтов ОС, поэтому в CI не гоняем
    test.skip(!!process.env.CI, "скриншотные сравнения платформозависимы")

    // Снимаем до старта раунда: содержимое детерминировано
    // (обложки «?», пустые поля, статичные кнопки и список «Что тренирует»)
    await expect(page).toHaveScreenshot("memory-initial.png", {
      animations: "disabled",
    })
  })
})
