import { expect, test } from '@playwright/test'

test('the longest case study title fits on one line across the layout range', async ({page}) => {
  await page.goto('/projects/guardian-ai/')
  await page.evaluate(() => document.fonts.ready)
  const title = page.getByRole('heading', {name:'Guardian AI', level:1})
  for (const width of [320, 360, 768, 1101, 1440, 1920]) {
    await page.setViewportSize({width,height:850})
    const lines = await title.evaluate(el => el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight))
    expect.soft(Math.round(lines), String(width)).toBe(1)
  }
})

test('the terminal keeps the scheme and domain together on narrow phones', async ({page}) => {
  await page.setViewportSize({width:320,height:780})
  await page.goto('/#contact')
  await page.evaluate(() => document.fonts.ready)
  const lines = await page.locator('.terminal code').evaluate(el => {
    const range = document.createRange()
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    const tops = new Set<number>()
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const index = node.textContent!.indexOf('https://jayadityadev.tech')
      if (index < 0) continue
      range.setStart(node, index)
      range.setEnd(node, index + 'https://jayadityadev.tech'.length)
      for (const rect of range.getClientRects()) tops.add(Math.round(rect.top))
    }
    return tops.size
  })
  expect(lines).toBe(1)
})
