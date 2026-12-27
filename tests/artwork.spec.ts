import { expect, test } from '@playwright/test'

test('each gallery image leads to the matching full-size project illustration', async ({ page, request }) => {
  const covers = [
    ['QuantNiti', 'quantniti', /candlesticks/i],
    ['QuizGenAI', 'quizgenai', /answer keys/i],
    ['Guardian AI', 'guardian-ai', /waveform/i],
    ['Brain MRI', 'brain-mri', /brain scans/i],
  ] as const

  for (const [name, slug, subject] of covers) {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/#projects')
    const card = page.getByRole('link', { name: new RegExp(name) })
    const thumbnail = card.locator('img')
    await thumbnail.scrollIntoViewIfNeeded()
    await thumbnail.evaluate(img => (img as HTMLImageElement).decode())
    expect(await thumbnail.evaluate(img => new URL((img as HTMLImageElement).currentSrc).pathname)).toBe('/images/' + slug + '-800.webp')

    await page.setViewportSize({ width: 1440, height: 900 })
    await card.click()
    const artwork = page.getByRole('article').getByRole('img', { name: subject })
    await expect(artwork).toBeVisible()
    const full = '/images/' + slug + '.webp'
    await expect.poll(() => artwork.evaluate(img => new URL((img as HTMLImageElement).currentSrc).pathname)).toBe(full)
    const response = await request.get(full)
    expect(response.headers()['content-type']).toBe('image/webp')
    expect((await response.body()).subarray(8, 12).toString()).toBe('WEBP')
  }
})

test('hover and keyboard focus reveal the artwork, and Escape returns to the case study', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/#projects')
  const card = page.getByRole('link', { name: /QuantNiti/ })
  const image = card.locator('img')
  const scale = () => image.evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).a)
  await card.hover()
  await expect.poll(scale).toBeGreaterThan(1.01)
  await page.mouse.move(0, 0)
  await expect.poll(scale).toBe(1)
  await page.getByRole('button', { name: 'List view' }).press('Tab')
  await expect(card).toBeFocused()
  await expect.poll(scale).toBeGreaterThan(1.01)
  await page.keyboard.press('Enter')
  const expand = page.getByRole('link', { name: 'View full artwork' })
  await expand.press('Enter')
  const viewer = page.getByRole('dialog', { name: 'QuantNiti artwork' })
  await expect(viewer.getByRole('img', { name: /candlesticks/i })).toBeInViewport()
  await page.keyboard.press('Escape')
  await expect(viewer).toBeHidden()
  await expect(expand).toBeFocused()
})

test.describe('touch gallery', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })

  test('a tap opens the case study and its uncropped artwork can be viewed and closed', async ({ page }) => {
    await page.goto('/#projects')
    await page.getByRole('link', { name: /Guardian AI/ }).locator('img').tap()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Guardian AI')
    await page.getByRole('link', { name: 'View full artwork' }).tap()
    const viewer = page.getByRole('dialog')
    await expect(viewer.getByRole('img', { name: /waveform/i })).toBeInViewport({ ratio: .99 })
    await viewer.getByRole('button', { name: 'Close artwork' }).tap()
    await expect(viewer).toBeHidden()
    await page.getByRole('link', { name: /Brain MRI/ }).tap()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Brain MRI')
  })
})
