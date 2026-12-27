import assert from 'node:assert/strict'
import { setTimeout as delay } from 'node:timers/promises'

const origin = 'https://jayadityadev.tech'
const revision = process.env.GITHUB_SHA

async function get(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) })
  assert.equal(response.status, 200, String(url))
  return response
}

// Vercel builds independently of GitHub Actions. Wait for this push on both aliases.
async function checkRelease(host) {
  for (let attempt = 0; attempt <= 30; attempt++) {
    const html = await (await get(host)).text()
    if (!revision || html.includes(`name="revision" content="${revision}"`)) {
      assert.ok(html.includes('<vercel-speed-insights'), 'Missing Speed Insights on ' + host)
      console.log('Verified HTTPS and release on', host)
      return html
    }
    if (attempt < 30) await delay(10000)
  }
  assert.fail(`${host} did not serve ${revision} within five minutes`)
}

const [homepage] = await Promise.all([origin, 'https://www.jayadityadev.tech'].map(checkRelease))
const image = homepage.match(/\/images\/server-0-800\.webp\?v=[a-f0-9]{16}/)?.[0]
assert.ok(image, 'Expected a versioned mobile illustration')
const artwork = new URL(image, origin)
const versioned = await get(artwork)
assert.match(versioned.headers.get('cache-control') ?? '', /immutable/)
artwork.search = ''
const direct = await get(artwork)
assert.doesNotMatch(direct.headers.get('cache-control') ?? '', /immutable/)
console.log('Verified versioned and direct image caching')
