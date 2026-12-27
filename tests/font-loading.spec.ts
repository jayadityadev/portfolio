import { expect, test } from '@playwright/test'

test('a delayed web font keeps phone hero actions within one line of their initial position', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const fonts = Promise.withResolvers<void>()
  await page.route('**/*.woff2', async route => {
    await fonts.promise
    await route.continue()
  })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const actions = page.locator('.intro-actions')
  const initialTop = await actions.evaluate(el => el.getBoundingClientRect().top)
  fonts.resolve()
  await page.evaluate(() => document.fonts.ready)
  const loadedTop = await actions.evaluate(el => el.getBoundingClientRect().top)
  const lineHeight = await page.locator('.intro p').evaluate(el => parseFloat(getComputedStyle(el).lineHeight))
  expect(Math.abs(loadedTop - initialTop)).toBeLessThanOrEqual(Math.ceil(lineHeight))
})
