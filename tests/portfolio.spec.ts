import { test, expect, type Page } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
import { portfolio as data } from '../portfolio.config'

const errors = new WeakMap<Page, string[]>()
test.beforeEach(async ({ page }) => {
  errors.set(page, [])
  page.on('pageerror', error => errors.get(page)!.push(error.message))
  page.on('response', response => {
    if (response.status() >= 400) errors.get(page)!.push(response.url() + ' ' + response.status())
  })
})
test.afterEach(async ({ page }) => expect(errors.get(page)).toEqual([]))

async function checkBounds(page: Page) {
  const overflow = await page.evaluate(async () => {
    await document.fonts.ready
    const width = document.documentElement.clientWidth
    const selector = 'h1,h2,h3,p,button,a,summary,dt,dd,.wordmark,.period'
    return [...document.querySelectorAll<HTMLElement>(selector)].filter(el => {
      const r = el.getBoundingClientRect()
      return r.width && (r.left < -1 || r.right > width + 1 || (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 2))
    }).map(el => el.outerHTML.slice(0,140))
  })
  expect(overflow).toEqual([])
}

test('all home layouts fit, including both sides of responsive breakpoints', async ({page, browserName}) => {
  await page.goto('/')
  await expect(page.locator('h1')).toContainText(data.role)
  const widths = browserName === 'chromium' ? [320,355,360,375,381,390,414,480,481,540,640,760,761,768,820,910,911,1024,1100,1101,1280,1366,1440,1920] : [320,390,768,1280,1440]
  for (const width of widths) {
    await test.step(String(width), async () => {
      await page.setViewportSize({ width, height: 880 })
      await checkBounds(page)
      const brand = await page.locator('.brand').boundingBox()
      const actions = await page.locator('.header-actions').boundingBox()
      expect(Math.abs(brand!.y + brand!.height/2 - actions!.y - actions!.height/2)).toBeLessThan(1)
      expect(brand!.x + brand!.width).toBeLessThan(actions!.x)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      const [machine, intro] = await Promise.all([page.locator('.machine').boundingBox(), page.locator('.intro').boundingBox()])
      expect(machine!.x > intro!.x + intro!.width || machine!.y > intro!.y + intro!.height).toBeTruthy()
    })
  }
})

test('mobile navigation handles tab, escape, and a section link', async ({page}) => {
  test.skip(!data.projects.length, 'No projects configured')
  await page.setViewportSize({width: 390,height: 844})
  await page.goto('/')
  const menu = page.locator('.menu-toggle')
  await menu.press('Enter')
  await expect(page.locator('nav a').first()).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await expect(page.locator('nav')).toBeHidden()
  await menu.click()
  await page.locator('nav a').first().click()
  await expect(page).toHaveURL(/#projects$/)
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('#projects h2')).toBeInViewport()
})

test('view selection and dark theme persist into case studies and back', async ({page}) => {
  test.skip(!data.projects.length, 'No projects configured')
  await page.goto('/')
  await page.locator('.theme-toggle').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark')
  await page.locator('.primary').click()
  await page.locator('button[data-layout=list]').click()
  await expect(page.locator('.gallery')).toHaveAttribute('data-layout','list')
  await expect(page.locator('.project-link')).toHaveCount(data.projects.length)
  await page.locator('.project-link').first().click()
  await expect(page.locator('h1')).toHaveText(data.projects[0].name)
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark')
  if (data.projects.length > 1) {
    await page.locator('a.next').click()
    await expect(page.locator('h1')).toHaveText(data.projects[1].name)
  }
  await page.locator('.back').first().click()
  await expect(page.locator('.gallery')).toHaveAttribute('data-layout','list')
  await page.locator('button[data-layout=grid]').click()
  await expect(page.locator('.gallery')).toHaveAttribute('data-layout','grid')
})

test('project pages, content, scrolling and image decoding', async ({page}) => {
  for (const item of data.projects) {
    await page.goto('/projects/' + item.slug + '/')
    await expect(page.locator('.story section')).toHaveCount(item.story.length)
    await expect(page.locator('.summary')).toHaveText(item.summary)
    await expect(page.locator('.info')).toContainText(item.year)
    await page.locator('.cover img').evaluate(img => (img as HTMLImageElement).decode())
    await checkBounds(page)
    await page.setViewportSize({ width: 360, height: 800 })
    await checkBounds(page)
    await page.setViewportSize({ width: 1280, height: 800 })
  }
})

test('job details, contact, clipboard and top navigation', async ({page,browserName,context}) => {
  await page.goto('/')
  for (const [i,job] of data.experience.entries()) {
    const entry = page.locator('details').nth(i)
    await entry.locator('summary').press('Enter')
    await expect(entry.locator('p')).toBeVisible()
    await expect(entry.locator('p')).toHaveText(job.details)
    await entry.locator('summary').press('Space')
    await expect(entry.locator('p')).toBeHidden()
  }
  await page.locator('.contact-link').click()
  await expect(page.locator('a.email')).toHaveAttribute('href', 'mailto:' + data.email)
  await expect(page.locator('.local time')).not.toBeEmpty()
  if (browserName === 'chromium') {
    await context.grantPermissions(['clipboard-read','clipboard-write'])
    await page.locator('.copy').click()
    await expect(page.getByRole('status')).toHaveText(data.labels.copied)
    expect(await page.evaluate(() => navigator.clipboard.readText())).toEqual(data.email)
  }
  await page.locator('.colophon a').click()
  await expect(page.locator('header')).toBeInViewport()
})

test('résumé uses the same source and prints', async ({page,browserName}, testInfo) => {
  test.skip(!!data.resumeUrl, 'Custom résumé configured')
  await page.goto('/')
  await page.locator('.resume-link').click()
  await expect(page.locator('h1')).toHaveText(data.name)
  await expect(page.locator('.project')).toHaveCount(data.projects.length)
  await page.setViewportSize({width:320,height:700})
  await checkBounds(page)
  await page.evaluate(() => { window.print = () => document.body.dataset.printed = 'true' })
  await page.locator('.controls button').click()
  await expect(page.locator('body')).toHaveAttribute('data-printed','true')
  await page.emulateMedia({media:'print'})
  await expect(page.locator('.controls')).toBeHidden()
  if (browserName === 'chromium') await page.pdf({path:testInfo.outputPath('resume.pdf'), format:'Letter'})
})

test('no scripts still leaves the work, links and native disclosures usable', async ({browser,baseURL}) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled:false, viewport:{width:390,height:780} })
  await page.goto('/')
  await expect(page.locator('.tier img').last()).toBeVisible()
  await expect(page.locator('.assembly-switch')).toBeHidden()
  if (data.projects.length) await expect(page.locator('nav a').first()).toBeVisible()
  if (data.experience.length) {
    await page.locator('summary').first().click()
    await expect(page.locator('details p').first()).toBeVisible()
  }
  await expect(page.locator('.email')).toHaveText(data.email)
  await page.close()
})

test('server layers follow scroll and reverse, with an instant reduced motion mode', async ({page}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const button = page.locator('.assembly-switch')
  const lid = page.locator('.tier').last()
  const offset = () => lid.evaluate(t => new DOMMatrixReadOnly(getComputedStyle(t).transform).m42 / t.clientHeight)
  await expect.poll(offset).toBeLessThan(-.31)
  await page.evaluate(() => scrollTo({top:340, behavior:'instant'}))
  await expect.poll(offset).toBeGreaterThan(-.25)
  await page.evaluate(() => scrollTo({top:0, behavior:'instant'}))
  await expect.poll(offset).toBeLessThan(-.31)
  await button.press('Enter')
  await expect.poll(offset).toBeGreaterThan(-.165)
  await expect(button).toHaveAccessibleName(data.labels.expand)
  await page.emulateMedia({ reducedMotion:'reduce' })
  await button.click()
  await page.evaluate(() => scrollTo({top:340, behavior:'instant'}))
  await expect.poll(offset).toBeLessThan(-.31)
  await expect(button).toHaveAccessibleName(data.labels.assemble)
})

test('axe scans main page, dark mode, compact navigation, case study and résumé', async ({page}) => {
  test.setTimeout(120000)
  async function audit() {
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()
    expect.soft(violations.map(v => [v.id, v.nodes.map(n => [n.target, n.failureSummary])])).toEqual([])
  }
  await page.goto('/')
  await audit()
  await page.locator('.theme-toggle').click()
  await audit()
  await page.setViewportSize({width:390,height:844})
  if (await page.locator('.menu-toggle').count()) await page.locator('.menu-toggle').click()
  await audit()
  if (data.projects.length) {
    await page.goto('/projects/' + data.projects[0].slug + '/')
    await audit()
  }
  await page.goto('/resume/')
  await audit()
})
