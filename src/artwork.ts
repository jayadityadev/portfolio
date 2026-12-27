import { hash } from 'node:crypto'
import { readFileSync } from 'node:fs'

// Keep public artwork paths stable for direct links while versioning embedded images.
export function artworkUrl(path: string) {
  if (!/^\/images\/[\w-]+\.webp$/.test(path)) return path
  const version = hash('sha256', readFileSync('public' + path)).slice(0, 16)
  return path + '?v=' + version
}
