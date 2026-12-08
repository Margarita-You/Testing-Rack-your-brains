import { test, expect } from "@playwright/test"

/**
 * Smoke-тесты основных страниц сайта: главная, список тренировок, «О проекте».
 * Проверяем, что страницы открываются с правильным title (metadata),
 * навигация в шапке работает и в консоли браузера нет ошибок.
 */

const PAGES = [
  { url: "/", title: "Rack your brains" },
  { url: "/trainings/", title: "Все тренировки" },
  { url: "/about/", title: "О проекте" },
]

test.describe("Smoke-тесты страниц", () => {
  for (const { url, title } of PAGES) {
    test(`Страница ${url}: открывается с правильным title и без ошибок в консоли`, async ({
      page,
    }) => {
      // Собираем ошибки консоли и страницы за время загрузки
      const consoleErrors: string[] = []
      page.on("console", (message) => {
        if (message.type() === "error") consoleErrors.push(message.text())
      })
      page.on("pageerror", (error) => consoleErrors.push(error.message))

      await page.goto(url)

      // Title берётся из metadata страницы, основной контент отрисован
      await expect(page).toHaveTitle(title)
      await expect(page.locator("main")).toBeVisible()
      expect(consoleErrors).toEqual([])
    })
  }

  test("Страница /trainings/: содержит ссылки на обе доступные игры", async ({
    page,
  }) => {
    await page.goto("/trainings/")
    await expect(page.locator("a[href*='memory-training']")).toBeVisible()
    await expect(page.locator("a[href*='attention-training']")).toBeVisible()
  })

  test("Навигация по шапке: переходы между главной, тренажёрами и «О проекте»", async ({
    page,
    baseURL,
  }) => {
    // Ссылки дублируются в мобильном меню и футере, берём только шапку
    const headerLink = (name: string) =>
      page.getByRole("banner").getByRole("link", { name })

    await page.goto("/")

    // Из шапки переходим в список тренировок
    await headerLink("Тренажеры").click()
    await expect(page).toHaveURL(/\/trainings\/$/)
    await expect(page).toHaveTitle("Все тренировки")

    // Затем на страницу «О проекте»
    await headerLink("О проекте").click()
    await expect(page).toHaveURL(/\/about\/$/)
    await expect(page).toHaveTitle("О проекте")

    // И возвращаемся на главную — ожидаемый адрес берём из baseURL конфига
    await headerLink("Главная").click()
    await expect(page).toHaveURL(`${baseURL}`)
    await expect(page).toHaveTitle("Rack your brains")
  })
})
