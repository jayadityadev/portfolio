import snapshot from './assets/github.json'

const day = 86_400_000

// GitHub publishes dates in weekday rows and counts in associated tooltip text.
// Only carry verified day counts into the page, never the response markup.
export function parseCalendar(html: string) {
  const labels = new Map<string, number>()
  for (const [, id, count] of html.matchAll(/<tool-tip [^>]*\bfor="(contribution-day-[^"]+)"[^>]*>(No|[\d,]+) contributions? on /g)) {
    labels.set(id, count === 'No' ? 0 : Number(count.replaceAll(',', '')))
  }
  const dates = new Map<string, number>()
  for (const [cell] of html.matchAll(/<td [^>]*\bdata-date="[^"]+"[^>]*>/g)) {
    const date = cell.match(/\bdata-date="(\d{4}-\d\d-\d\d)"/)?.[1]
    const id = cell.match(/\bid="([^"]+)"/)?.[1]
    const count = id && labels.get(id)
    if (!date || typeof count !== 'number' || !Number.isSafeInteger(count) || dates.has(date)) return
    dates.set(date, count)
  }
  const keys = [...dates.keys()].sort()
  if (keys.length < 365 || keys.length > 371) return
  const start = keys[0]
  const first = Date.parse(start)
  if (new Date(first).getUTCDay() !== 0) return
  if (keys.some((date, i) => new Date(first + i * day).toISOString().slice(0, 10) !== date)) return
  const counts = keys.map(date => dates.get(date)!)
  const total = html.match(/([\d,]+)\s+contributions?\s+in the last year/)?.[1]
  if (counts.reduce((sum, n) => sum + n, 0) !== Number(total?.replaceAll(',', ''))) return
  return { start, counts }
}

export async function loadCalendar(profile: string) {
  const user = profile.match(/^https:\/\/github\.com\/([\w-]+)\/?$/)?.[1]
  if (!user) return
  try {
    const response = await fetch(`https://github.com/users/${user}/contributions`, {
      headers: { 'Accept-Language': 'en' },
      signal: AbortSignal.timeout(4000),
    })
    if (response.ok) {
      const calendar = parseCalendar(await response.text())
      if (calendar) return calendar
    }
  } catch {
    // The static site should build offline too.
  }
  const fallback = user === snapshot.user ? snapshot : undefined
  console.warn(fallback ? 'Using dated GitHub activity snapshot.' : 'GitHub activity unavailable.')
  return fallback
}
