import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'

const localChrome = existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined
const url = process.env.TEST_URL || 'http://127.0.0.1:4339'
export default defineConfig({
  testDir: 'tests',
  timeout: 60_000,
  expect: { timeout: 8000 },
  workers: 1,
  use: { baseURL: url, reducedMotion: 'reduce', screenshot: 'only-on-failure' },
  reporter: 'list',
  projects: [
    { name: 'chromium', use: { browserName: 'chromium', launchOptions: { executablePath: process.env.CHROME_PATH || localChrome } } },
    ...(process.env.ALL_ENGINES ? [
      { name: 'firefox', use: { browserName: 'firefox' as const } },
      { name: 'webkit', use: { browserName: 'webkit' as const, launchOptions: { executablePath: process.env.WEBKIT_PATH } } },
    ] : []),
  ],
  webServer: process.env.TEST_URL ? undefined : {
    command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 4339 --ignore-lock',
    url,
    timeout: 120_000,
    reuseExistingServer: false,
  },
})
