import { defineConfig } from 'astro/config'

const host = process.env.CODEX_PREVIEW_HOST

export default defineConfig({
  site: 'https://jayadityadev.tech',
  devToolbar: { enabled: false },
  server: { port: 3000 },
  vite: {
    server: {
      strictPort: true,
      allowedHosts: host ? [host] : [],
    },
  },
})
