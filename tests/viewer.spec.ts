import { expect, test } from '@playwright/test'

test('keyboard users can open the native artwork dialog before motion loads', async ({page}) => {
  await page.route('**/*.js', route => route.abort())
  await page.goto('/projects/quantniti/')
  const expand = page.getByRole('link', {name:'View full artwork'})
  await expand.press('Enter')
  const viewer = page.getByRole('dialog', {name:'QuantNiti artwork'})
  await expect(viewer).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(expand).toBeFocused()
})
