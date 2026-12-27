import { expect, test } from '@playwright/test'

const command = 'curl -sL https://jayadityadev.tech/api/contact.json'

test('the terminal command links to the local JSON and copies the production address', async ({ page, context, browserName }) => {
  await page.goto('/#contact')
  const link = page.getByRole('link', { name: command })
  await expect(link).toHaveAttribute('href', '/api/contact.json')
  if (browserName === 'chromium') {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    const copy = page.getByRole('button', { name: 'Copy command' })
    await copy.press('Enter')
    await expect(page.getByRole('status')).toHaveText('Command copied')
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(command)
    await page.getByRole('button', { name: 'Copy email' }).click()
    await expect(page.getByRole('status')).toHaveText('Email copied')
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('jayadityadev10@gmail.com')
  }
  await link.click()
  await expect(page).toHaveURL(/\/api\/contact\.json$/)
})

test('clipboard denial leaves the exact text selected for manual copy', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))
  await page.goto('/projects/guardian-ai/#contact')
  for (const [name, text] of [['Copy command', command], ['Copy email', 'jayadityadev10@gmail.com']]) {
    await page.getByRole('button', { name }).click()
    await expect(page.getByRole('status')).toContainText('Text selected')
    expect(await page.evaluate(() => window.getSelection()?.toString())).toBe(text)
  }
})

test('contact and project links remain usable without scripts', async ({browser, baseURL}) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false, viewport: { width: 360, height: 740 } })
  await page.goto('/#contact')
  const footer = page.getByRole('contentinfo')
  await expect(footer.getByRole('button')).toHaveCount(0)
  for (const [name, href] of [
    ['jayadityadev10@gmail.com', 'mailto:jayadityadev10@gmail.com'],
    ['GitHub', 'https://github.com/jayadityadev'],
    ['LinkedIn', 'https://linkedin.com/in/jayadityadev26'],
    [command, '/api/contact.json'],
  ]) {
    await expect(footer.getByRole('link', { name })).toHaveAttribute('href', href)
  }
  await page.getByRole('link', { name: /QuantNiti/ }).click()
  await page.getByRole('link', { name: 'View full artwork' }).click()
  await expect(page).toHaveURL(/\/images\/quantniti\.webp$/)
  await page.close()
})

test('contact command fits two lines on phones and small tablets', async ({page}) => {
  await page.goto('/#contact')
  await page.evaluate(() => document.fonts.ready)
  const link = page.getByRole('link', {name:command})
  for (const width of [360,390,768,1024]) {
    await page.setViewportSize({width,height:800})
    const lines = await link.evaluate(el => {
      const range = document.createRange()
      range.selectNodeContents(el.querySelector('code')!)
      return new Set([...range.getClientRects()].filter(r => r.width > 0).map(r => Math.round(r.top))).size
    })
    expect(lines, String(width)).toBeLessThanOrEqual(2)
  }
})

test('the whole command fits a single desktop line', async ({page}) => {
  await page.setViewportSize({width:1440,height:900})
  await page.goto('/#contact')
  await page.evaluate(() => document.fonts.ready)
  const height = await page.getByRole('link', {name:command}).evaluate(el => el.getBoundingClientRect().height)
  expect(height).toBeLessThan(32)
})
