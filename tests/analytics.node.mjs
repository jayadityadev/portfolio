import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { promisify } from 'node:util'

const run = promisify(execFile)
const scriptUrl = 'https://analytics.example.test/script.js'
const websiteId = '12345678-1234-4234-8234-123456789abc'

for (const [name, environment, url, id, enabled] of [
  ['configured production', 'production', scriptUrl, websiteId, true],
  ['configured preview', 'preview', scriptUrl, websiteId, false],
  ['production without the script URL', 'production', '', websiteId, false],
  ['production without the website ID', 'production', scriptUrl, '', false],
  ['production with an HTTP script URL', 'production', 'http://analytics.example.test/script.js', websiteId, false],
]) {
  test(`Umami in ${name}`, async (t) => {
    const output = await mkdtemp(join(tmpdir(), 'portfolio-analytics-'))
    t.after(() => rm(output, { recursive: true, force: true }))

    await run('npm', ['run', 'build', '--', '--outDir', output], {
      env: { ...process.env, VERCEL_ENV: environment, UMAMI_SCRIPT_URL: url, UMAMI_WEBSITE_ID: id },
    })

    const pages = (await readdir(output, { recursive: true })).filter((path) => path.endsWith('index.html'))
    assert.ok(pages.includes('index.html'))
    assert.ok(pages.includes(join('resume', 'index.html')))
    assert.ok(pages.includes(join('projects', 'quantniti', 'index.html')))

    for (const page of pages) {
      const html = await readFile(join(output, page), 'utf8')
      const trackers = html.match(/<script\b[^>]*\bdata-website-id=[^>]*>/g) ?? []
      assert.equal(trackers.length, enabled ? 1 : 0, page)
      if (enabled) {
        assert.ok(html.slice(0, html.indexOf('</head>')).includes(trackers[0]), page)
        assert.ok(trackers[0].includes(`src="${scriptUrl}"`), page)
        assert.ok(trackers[0].includes(`data-website-id="${websiteId}"`), page)
        assert.ok(trackers[0].includes('data-domains="jayadityadev.tech,www.jayadityadev.tech"'), page)
        assert.match(trackers[0], /\sdefer(?:\s|>)/, page)
      }
    }
  })
}
