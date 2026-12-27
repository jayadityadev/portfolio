import { expect, test, type Page } from '@playwright/test'
import { hash } from 'node:crypto'

test.use({ deviceScaleFactor: 3, viewport: { width: 390, height: 844 } })

async function loadHomeArtwork(page: Page) {
  await page.goto('/')
  const urls: string[] = []
  for (const image of await page.locator('.tier img, .cover img').all()) {
    await image.scrollIntoViewIfNeeded()
    urls.push(await image.evaluate(async el => {
      const img = el as HTMLImageElement
      await img.decode()
      return img.currentSrc
    }))
  }
  return urls
}

test('high-density phones download only compact server layers and gallery thumbnails', async ({ page }) => {
  const artwork = new Set<string>()
  page.on('request', request => {
    const { pathname } = new URL(request.url())
    if (pathname.startsWith('/images/')) artwork.add(pathname)
  })

  await loadHomeArtwork(page)
  expect([...artwork].sort()).toEqual([
    '/images/brain-mri-800.webp',
    '/images/guardian-ai-800.webp',
    '/images/quantniti-800.webp',
    '/images/quizgenai-800.webp',
    '/images/server-0-800.webp',
    '/images/server-1-800.webp',
    '/images/server-2-800.webp',
    '/images/server-3-800.webp',
  ])
})

test('mobile artwork and the full-size viewer use content-versioned URLs', async ({ page, request }) => {
  const urls = await loadHomeArtwork(page)
  await page.goto('/projects/quantniti/')
  await page.getByRole('link', { name: 'View full artwork' }).click()
  const original = await page.getByRole('dialog').getByRole('img').evaluate(async el => {
    const image = el as HTMLImageElement
    await image.decode()
    return image.currentSrc
  })
  expect(new URL(original).pathname).toBe('/images/quantniti.webp')
  for (const url of [...urls, original]) {
    const response = await request.get(url)
    expect(response.ok()).toBe(true)
    const version = hash('sha256', await response.body()).slice(0, 16)
    expect(new URL(url).searchParams.get('v'), url).toBe(version)
  }
})
