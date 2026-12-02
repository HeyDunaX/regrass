/**
 * Resets the ISOLATED e2e database (data/e2e.db), applies migrations and seeds it.
 * Refuses to touch any database whose URL does not contain "e2e".
 */
import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const url = process.env.DATABASE_URL ?? ''
if (!url.startsWith('file:') || !url.includes('e2e')) {
  console.error(`[e2e-prepare] refusing to reset non-e2e database`)
  process.exit(2)
}
const file = path.resolve(url.replace(/^file:/, ''))
for (const s of ['', '-wal', '-shm', '-journal']) fs.rmSync(file + s, { force: true })
fs.mkdirSync(path.dirname(file), { recursive: true })

const env = { ...process.env, NODE_OPTIONS: '--no-deprecation' }
execSync('npx payload migrate', { stdio: 'inherit', env })
execSync('npx payload run src/seed/run.ts', { stdio: 'inherit', env })
console.log('[e2e-prepare] database ready')
