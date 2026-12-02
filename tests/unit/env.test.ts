import { afterEach, describe, expect, it, vi } from 'vitest'

const base = {
  DATABASE_URL: 'file:./data/x.db',
  PAYLOAD_SECRET: 'x'.repeat(40),
  NODE_ENV: 'development',
}

async function load(env: Record<string, string | undefined>) {
  vi.resetModules()
  const saved = { ...process.env }
  process.env = { ...env } as NodeJS.ProcessEnv
  try {
    const mod = await import('@/lib/env')
    return mod.getServerEnv()
  } finally {
    process.env = saved
  }
}

describe('environment validation', () => {
  afterEach(() => vi.resetModules())

  it('accepts a valid local configuration', async () => {
    const env = await load(base)
    expect(env.PAYLOAD_DB_PUSH).toBe(false)
  })

  it('requires PAYLOAD_SECRET of at least 32 chars', async () => {
    await expect(load({ ...base, PAYLOAD_SECRET: 'short' })).rejects.toThrow(/PAYLOAD_SECRET/)
  })

  it('requires an auth token for remote Turso', async () => {
    await expect(load({ ...base, DATABASE_URL: 'libsql://reglass-org.turso.io' })).rejects.toThrow(
      /DATABASE_AUTH_TOKEN/,
    )
  })

  it('rejects partially configured object storage', async () => {
    await expect(load({ ...base, S3_BUCKET: 'media' })).rejects.toThrow(/partially configured/)
  })

  it('forbids schema push in production', async () => {
    await expect(
      load({ ...base, NODE_ENV: 'production', PAYLOAD_DB_PUSH: 'true' }),
    ).rejects.toThrow(/PAYLOAD_DB_PUSH/)
  })

  it('accepts Turso Marketplace env var aliases (TURSO_DATABASE_URL / TURSO_AUTH_TOKEN)', async () => {
    const env = await load({
      TURSO_DATABASE_URL: 'libsql://reglass-prod-org.turso.io',
      TURSO_AUTH_TOKEN: 'dummy-turso-token',
      PAYLOAD_SECRET: 'x'.repeat(40),
      NODE_ENV: 'production',
    })
    expect(env.DATABASE_URL).toBe('libsql://reglass-prod-org.turso.io')
    expect(env.DATABASE_AUTH_TOKEN).toBe('dummy-turso-token')
  })

  it('never prints secret values in errors', async () => {
    const secret = 'super-secret-token-value'
    await expect(
      load({ ...base, DATABASE_URL: 'not-a-url', DATABASE_AUTH_TOKEN: secret }),
    ).rejects.toThrow(expect.objectContaining({ message: expect.not.stringContaining(secret) }))
  })
})
