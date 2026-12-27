import { expect, test } from '@playwright/test'

test('hiring teams can identify Jayaditya and verify the work behind each project', async ({page}) => {
  await page.goto('/')
  expect(await page.title()).toBe('Jayaditya Dev — Backend & AI Engineer')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Backend & AI Engineer')
  await expect(page.getByText('Available for full-time roles')).toBeVisible()
  await expect(page.getByText('7HiddenLayers', { exact: true })).toBeVisible()
  await expect(page.getByText('June 2026 – Present')).toBeVisible()
  await expect(page.getByText(/KS Institute of Technology/)).toBeVisible()
  await expect(page.getByText(/TryHackMe/)).toBeVisible()
  await expect(page.getByRole('link', {name:'jayadityadev10@gmail.com'})).toHaveAttribute('href','mailto:jayadityadev10@gmail.com')

  const work = [
    ['QuantNiti', 'QuantNiti', 'session'],
    ['QuizGenAI', 'QuizGenAI', 'Hire-4-Thon'],
    ['Guardian AI', 'Guardian-AI', 'WebSocket'],
    ['Brain MRI', 'BrainTumorClassification', 'Grad-CAM'],
  ]
  await expect(page.locator('#projects h3')).toHaveText(work.map(([name]) => name))
  for (const [name, repo, evidence] of work) {
    await page.getByRole('link', {name: new RegExp(name)}).click()
    await expect(page.getByRole('heading', {level:1})).toHaveText(name)
    await expect(page.getByRole('article')).toContainText(evidence)
    await expect(page.getByRole('link', {name:'Source code'})).toHaveAttribute('href', 'https://github.com/jayadityadev/' + repo)
    await page.goto('/')
  }
})

test('existing contact and CV URLs work alongside the printable résumé', async ({page,request}) => {
  const response = await request.get('/api/contact.json')
  expect(response.status()).toBe(200)
  expect(response.headers()['content-type']).toContain('application/json')
  expect(await response.json()).toMatchObject({
    name: 'Jayaditya Dev',
    role: 'Systems / Backend / AI Engineer',
    status: 'Available for full-time backend & AI engineering roles',
    location: 'Bengaluru, Karnataka, IN',
    contact: {
      email: 'jayadityadev10@gmail.com',
      github: 'https://github.com/jayadityadev',
      linkedin: 'https://linkedin.com/in/jayadityadev26',
      resume: 'https://jayadityadev.tech/resume.pdf',
    },
    focus: expect.arrayContaining(['RAG pipelines & multi-agent systems']),
    message: expect.any(String),
  })
  const pdf = await request.get('/resume.pdf')
  expect(pdf.headers()['content-type']).toContain('application/pdf')
  expect((await pdf.body()).subarray(0,5).toString()).toBe('%PDF-')
  await page.goto('/resume/')
  await expect(page.getByRole('link', {name:'Download PDF'})).toHaveAttribute('href', '/resume.pdf')
  await expect(page.getByText(/KS Institute of Technology/)).toBeVisible()
})

test('shared pages identify their production URL and show a branded preview', async ({page,request}) => {
  for (const route of ['/', '/resume/', '/projects/quantniti/', '/projects/quizgenai/', '/projects/guardian-ai/', '/projects/brain-mri/']) {
    await page.goto(route)
    const canonical = 'https://jayadityadev.tech' + route
    expect(await page.locator('link[rel=canonical]').getAttribute('href', {timeout: 2000})).toBe(canonical)
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content',canonical)
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content','https://jayadityadev.tech/preview.png')
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content',await page.title())
  }
  const preview = await request.get('/preview.png')
  expect(preview.headers()['content-type']).toContain('image/png')
  const image = await preview.body()
  expect([image.readUInt32BE(16), image.readUInt32BE(20)]).toEqual([1200,630])
})

test('name stays on one line and the full role fits two lines', async ({page}) => {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  for (const width of [320, 360, 390, 414, 768, 1101, 1440, 1920]) {
    await page.setViewportSize({width, height: 900})
    for (const [text, count] of [['Jayaditya Dev',1], ['Backend & AI Engineer',2]] as const) {
      const lines = await page.getByText(text, {exact:true}).first().evaluate(el => {
        const range = document.createRange()
        range.selectNodeContents([...el.childNodes].find(node => node.textContent?.trim())!)
        return new Set([...range.getClientRects()].map(rect => Math.round(rect.top))).size
      })
      expect.soft(lines, text + ' at ' + width).toBe(count)
    }
  }
})
