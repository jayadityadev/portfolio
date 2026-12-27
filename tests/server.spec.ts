import { test, expect, type Page } from '@playwright/test'

// Compare the visible span of all four layers independently of page scroll.
async function layerSpan(page: Page) {
  return page.locator('.tier img').evaluateAll(images => {
    const tops = images.map(img => img.getBoundingClientRect().top)
    return Math.round(tops[0] - tops[3])
  })
}

test('the complete server stays open on phones until the drawing approaches the top', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 695 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await expect.poll(() => layerSpan(page)).toBeGreaterThan(166)
  await page.evaluate(() => scrollTo({ top: 320, behavior: 'instant' }))
  await expect(page.locator('.assembly')).toBeInViewport({ ratio: 1 })
  expect(await layerSpan(page)).toBeGreaterThan(166)
  await page.evaluate(() => scrollTo({ top: 590, behavior: 'instant' }))
  await expect.poll(() => layerSpan(page)).toBeLessThan(125)
  await page.evaluate(() => scrollTo({ top: 320, behavior: 'instant' }))
  await expect.poll(() => layerSpan(page)).toBeGreaterThan(166)
})

test('keyboard assembly and separation reach both endpoints even mid-scroll', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await expect.poll(() => layerSpan(page)).toBeGreaterThan(253)
  await page.evaluate(() => scrollTo({ top: 210, behavior: 'instant' }))
  await expect.poll(() => layerSpan(page)).toBeLessThan(225)
  const button = page.getByRole('button', { name: 'Assemble server' })
  await button.press('Space')
  await expect.poll(() => layerSpan(page)).toBeLessThan(139)
  await page.getByRole('button', { name: 'Separate layers' }).press('Enter')
  await expect.poll(() => layerSpan(page)).toBeGreaterThan(253)
  await expect(button).toBeFocused()
})

test('the layer spacing control moves every layer and stays still on scroll with reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const slider = page.getByRole('slider', { name: 'Layer spacing' })
  await expect(slider).toHaveValue('100')
  await page.evaluate(() => document.fonts.ready)
  const tops = () => page.locator('.machine').evaluate(machine => {
    const top = machine.getBoundingClientRect().top
    return Array.from(machine.querySelectorAll('img'), image => image.getBoundingClientRect().top - top)
  })
  const open = await tops()
  await slider.press('Home')
  const closed = await tops()
  await expect(page.getByRole('button', { name: 'Separate layers' })).toBeVisible()
  await slider.press('ArrowRight')
  const between = await tops()
  for (const [i, y] of between.entries()) {
    expect(y).toBeGreaterThan(Math.min(open[i], closed[i]))
    expect(y).toBeLessThan(Math.max(open[i], closed[i]))
  }
  await slider.press('End')
  expect(await tops()).toEqual(open)
  await page.evaluate(() => scrollTo({ top: 590, behavior: 'instant' }))
  await expect(slider).toHaveValue('100')
  expect(await layerSpan(page)).toBeGreaterThan(166)
})

test.describe('touch', () => {
  test.use({ hasTouch: true, viewport: { width: 360, height: 780 } })

  test('tap the machine to assemble it, then set the spacing by touch', async ({ page }) => {
    await page.goto('/')
    const machine = await page.locator('.machine').boundingBox()
    await page.touchscreen.tap(machine!.x + machine!.width / 2, machine!.y + machine!.height / 2)
    const slider = page.getByRole('slider', { name: 'Layer spacing' })
    await expect(slider).toHaveValue('0')
    const closed = await layerSpan(page)
    await slider.tap()
    const partial = await layerSpan(page)
    expect(partial).toBeGreaterThan(closed)
    await page.getByRole('button', { name: 'Assemble server' }).tap()
    await expect(slider).toHaveValue('0')
    await page.getByRole('button', { name: 'Separate layers' }).tap()
    await expect(slider).toHaveValue('100')
    expect(await layerSpan(page)).toBeGreaterThan(partial)
  })
})

test('without scripts all four layers remain separated and there are no inert controls', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 844 } })
  await page.goto('/')
  await expect(page.locator('.tier img')).toHaveCount(4)
  for (const image of await page.locator('.tier img').all()) {
    await expect(image).toBeVisible()
    expect(await image.evaluate(element => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  }
  await expect(page.getByRole('slider')).toHaveCount(0)
  await expect(page.locator('.assembly-switch')).toBeHidden()
  expect(await layerSpan(page)).toBeGreaterThan(166)
  await page.close()
})

test('opening a scroll-assembled server does not disable the next scroll cycle', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const slider = page.getByRole('slider', { name: 'Layer spacing' })
  await expect(slider).toHaveValue('100')
  const scrollToY = (top: number) => page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), top)
  await scrollToY(410)
  await expect(slider).toHaveValue('0')
  await page.getByRole('button', { name: 'Separate layers' }).click()
  await expect(slider).toHaveValue('100')
  await scrollToY(0)
  await expect(page.locator('header')).toBeInViewport()
  await scrollToY(410)
  await expect(slider).toHaveValue('0')
})

test('the slider immediately takes over an in-flight assembly', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const slider = page.getByRole('slider', { name: 'Layer spacing' })
  await expect(slider).toHaveValue('100')
  await page.getByRole('button', { name: 'Assemble server' }).press('Enter')
  await expect.poll(async () => Number(await slider.inputValue())).toBeLessThan(95)
  await slider.press('End')
  expect(await slider.inputValue()).toBe('100')
  await expect(page.getByRole('button', { name: 'Assemble server' })).toBeVisible()
})
