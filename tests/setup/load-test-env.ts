import dotenv from 'dotenv'
import path from 'node:path'

// Must run before any module imports the Payload config.
dotenv.config({ path: path.resolve(process.cwd(), 'test.env'), override: true })

if (!/test/i.test(process.env.DATABASE_URL ?? '')) {
  throw new Error(
    'Integration tests must use an isolated test database (DATABASE_URL containing "test").',
  )
}
