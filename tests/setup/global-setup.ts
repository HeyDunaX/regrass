import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

import dotenv from 'dotenv'

/**
 * Recreates the isolated test database from scratch and applies migrations
 * exactly like production would (`payload migrate`). Never touches .env's DB.
 */
export default function globalSetup() {
  const env = dotenv.parse(fs.readFileSync(path.resolve('test.env')))
  const url = env.DATABASE_URL ?? ''
  if (!url.startsWith('file:') || !/test/i.test(url)) {
    throw new Error(`Refusing to reset non-test database: ${url.replace(/\?.*$/, '')}`)
  }
  const file = path.resolve(url.replace(/^file:/, ''))
  for (const suffix of ['', '-wal', '-shm', '-journal']) fs.rmSync(file + suffix, { force: true })
  fs.mkdirSync(path.dirname(file), { recursive: true })

  execSync('npx payload migrate', {
    stdio: 'pipe',
    env: { ...process.env, ...env, NODE_OPTIONS: '--no-deprecation', PAYLOAD_MIGRATING: 'true' },
  })
}
