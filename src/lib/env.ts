import { z } from 'zod'

/**
 * Server-side environment validation.
 *
 * NEVER import this module from a Client Component: it reads secrets.
 * Only variables prefixed with NEXT_PUBLIC_ are allowed to reach the browser,
 * and no database or storage credential may ever use that prefix.
 */

const optionalString = z
  .string()
  .trim()
  .transform((v) => (v === '' ? undefined : v))
  .optional()

const serverEnvSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),

    // Database (Payload SQLite/libSQL adapter). `file:` for local dev/tests,
    // `libsql://<db>-<org>.turso.io` for Turso.
    DATABASE_URL: z
      .string()
      .min(1, 'DATABASE_URL is required')
      .refine(
        (v) => /^(file:|libsql:|https?:|wss?:)/.test(v),
        'DATABASE_URL must start with file:, libsql:, http(s): or ws(s):',
      ),
    DATABASE_AUTH_TOKEN: optionalString,

    PAYLOAD_SECRET: z.string().min(32, 'PAYLOAD_SECRET must be at least 32 characters'),
    NEXT_PUBLIC_SITE_URL: z.string().url().default('http://localhost:3000'),

    // Opt-in only. Default: schema changes go through migrations.
    PAYLOAD_DB_PUSH: z
      .enum(['true', 'false'])
      .default('false')
      .transform((v) => v === 'true'),

    // Optional S3-compatible object storage (Cloudflare R2 recommended).
    S3_BUCKET: optionalString,
    S3_ENDPOINT: optionalString,
    S3_ACCESS_KEY_ID: optionalString,
    S3_SECRET_ACCESS_KEY: optionalString,
    S3_REGION: optionalString,
    S3_PUBLIC_URL: optionalString,

    // Rate limiting (per-instance, in-memory). See docs/SECURITY.md.
    RATE_LIMIT_DISABLED: z
      .enum(['true', 'false'])
      .default('false')
      .transform((v) => v === 'true'),
  })
  .superRefine((env, ctx) => {
    const isRemote = /^(libsql:|https?:|wss?:)/.test(env.DATABASE_URL)
    if (isRemote && !env.DATABASE_AUTH_TOKEN && !/localhost|127\.0\.0\.1/.test(env.DATABASE_URL)) {
      ctx.addIssue({
        code: 'custom',
        path: ['DATABASE_AUTH_TOKEN'],
        message: 'DATABASE_AUTH_TOKEN is required for a remote Turso database',
      })
    }

    const s3Keys = ['S3_BUCKET', 'S3_ENDPOINT', 'S3_ACCESS_KEY_ID', 'S3_SECRET_ACCESS_KEY'] as const
    const provided = s3Keys.filter((k) => env[k])
    if (provided.length > 0 && provided.length < s3Keys.length) {
      ctx.addIssue({
        code: 'custom',
        path: ['S3_BUCKET'],
        message: `Object storage is partially configured. Set all of: ${s3Keys.join(', ')}`,
      })
    }

    if (env.NODE_ENV === 'production' && env.PAYLOAD_DB_PUSH) {
      ctx.addIssue({
        code: 'custom',
        path: ['PAYLOAD_DB_PUSH'],
        message: 'PAYLOAD_DB_PUSH must not be enabled in production. Use migrations.',
      })
    }
  })

export type ServerEnv = z.infer<typeof serverEnvSchema>

let cached: ServerEnv | undefined

export function getServerEnv(): ServerEnv {
  if (cached) return cached
  const rawEnv = {
    ...process.env,
    DATABASE_URL: process.env.DATABASE_URL || process.env.TURSO_DATABASE_URL,
    DATABASE_AUTH_TOKEN: process.env.DATABASE_AUTH_TOKEN || process.env.TURSO_AUTH_TOKEN,
  }
  const parsed = serverEnvSchema.safeParse(rawEnv)
  if (!parsed.success) {
    // Print variable NAMES and messages only — never values.
    const details = parsed.error.issues
      .map((i) => `  - ${i.path.join('.') || '(root)'}: ${i.message}`)
      .join('\n')
    throw new Error(`[RE:GLASS] Invalid environment configuration:\n${details}`)
  }
  cached = parsed.data
  return cached
}

export function isObjectStorageConfigured(env: ServerEnv = getServerEnv()): boolean {
  return Boolean(
    env.S3_BUCKET && env.S3_ENDPOINT && env.S3_ACCESS_KEY_ID && env.S3_SECRET_ACCESS_KEY,
  )
}
