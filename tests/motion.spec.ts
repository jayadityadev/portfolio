import { expect, test } from '@playwright/test'

test('the native experience disclosure resizes smoothly in both directions and reverses', async ({page}) => {
  await page.goto('/#experience')
  await page.evaluate(() => document.fonts.ready)
  const heading = page.locator('#experience summary')
  const entry = page.locator('#experience details')
  const height = () => entry.evaluate(el => el.getBoundingClientRect().height)
  const closed = await height()
  await heading.press('Enter')
  const open = await height()
  expect(open).toBeGreaterThan(closed + 50)
  await heading.press('Space')
  expect(await height()).toBe(closed)

  await page.emulateMedia({reducedMotion:'no-preference'})
  for (const initial of [closed, open]) {
    const sizes = await entry.evaluate(async el => {
      el.querySelector('summary')!.click()
      const frames = []
      for (let i=0; i<6; i++) {
        await new Promise(requestAnimationFrame)
        frames.push(el.getBoundingClientRect().height)
      }
      return frames
    })
    expect(sizes.some(size => size > closed + 1 && size < open - 1)).toBe(true)
    await heading.press('Enter')
    await expect.poll(height).toBe(initial)
    await expect(heading).toBeFocused()
    await heading.press('Space')
    await expect.poll(height).toBe(initial === closed ? open : closed)
  }
  await heading.press('Enter')
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect.poll(height).toBe(open)
  await heading.press('Space')
  expect(await height()).toBe(closed)
})

test('reversing gallery layout carries the artwork from its current size and honors motion changes', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900})
  await page.goto('/#projects')
  await page.evaluate(() => document.fonts.ready)
  const grid = page.getByRole('button', {name:'Grid view'})
  const list = page.getByRole('button', {name:'List view'})
  const cover = page.locator('.project-link .cover').first()
  const width = () => cover.evaluate(el => el.getBoundingClientRect().width)
  const full = await width()
  await list.press('Enter')
  const compact = await width()
  expect(compact).toBeLessThan(full / 2)
  await grid.press('Enter')
  expect(await width()).toBe(full)

  await page.emulateMedia({reducedMotion:'no-preference'})
  const positions = await page.evaluate(async () => {
    const art = document.querySelector('.project-link .cover')!
    const read = () => art.getBoundingClientRect().width
    const buttons = document.querySelectorAll<HTMLButtonElement>('.view-switch button')
    buttons[1].click()
    for (let i=0; i<4; i++) await new Promise(requestAnimationFrame)
    const interrupted = read()
    buttons[0].click()
    return [interrupted, read()]
  })
  expect(positions[0]).toBeGreaterThan(compact + 1)
  expect(positions[0]).toBeLessThan(full - 1)
  expect(Math.abs(positions[1] - positions[0])).toBeLessThan(2)
  await expect.poll(width).toBe(full)
  await list.press('Enter')
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect.poll(width).toBe(compact)
  await expect(list).toBeFocused()
  await expect(list).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link',{name:/QuantNiti/})).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/projects\/quantniti\/$/)
})

test('project illustrations stay separate through both layout changes', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'no-preference'})
  await page.goto('/#projects')
  await page.evaluate(() => document.fonts.ready)
  for (const layout of ['list', 'grid']) {
    const overlaps = await page.evaluate(async layout => {
      const covers = [...document.querySelectorAll('.project-link .cover')]
      document.querySelector<HTMLButtonElement>('button[data-layout=' + layout + ']')!.click()
      const collisions = []
      const start = performance.now()
      do {
        await new Promise(requestAnimationFrame)
        const rects = covers.map(cover => cover.getBoundingClientRect())
        if (rects.some((a,i) => rects.slice(i+1).some(b =>
          a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
        ))) collisions.push(Math.round(performance.now() - start))
      } while (performance.now() - start < 420)
      return collisions
    }, layout)
    expect(overlaps, layout).toEqual([])
  }
})

test('switching to the text-only phone layout never blanks out the list', async ({page}) => {
  await page.setViewportSize({width:390, height:844})
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.goto('/#projects')
  const opacity = await page.evaluate(() => {
    document.querySelector<HTMLButtonElement>('button[data-layout=list]')!.click()
    return Number(getComputedStyle(document.querySelector('.project-copy')!).opacity)
  })
  expect(opacity).toBeGreaterThan(0.5)
  await page.getByRole('link', {name:/QuizGenAI/}).click()
  await expect(page).toHaveURL(/\/projects\/quizgenai\/$/)
})
