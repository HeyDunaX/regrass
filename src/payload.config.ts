import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { en } from '@payloadcms/translations/languages/en'
import { vi } from '@payloadcms/translations/languages/vi'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { AuditLogs } from './collections/AuditLogs'
import { BottleExchanges } from './collections/BottleExchanges'
import { Bookings } from './collections/Bookings'
import { Customers } from './collections/Customers'
import { DiscountRules } from './collections/DiscountRules'
import { MAX_UPLOAD_BYTES, Media } from './collections/Media'
import { Orders } from './collections/Orders'
import { Pages } from './collections/Pages'
import { Products } from './collections/Products'
import { Users } from './collections/Users'
import { VoucherRedemptions } from './collections/VoucherRedemptions'
import { Vouchers } from './collections/Vouchers'
import { WorkshopSessions } from './collections/WorkshopSessions'
import { Workshops } from './collections/Workshops'
import { endpoints } from './endpoints'
import { globals } from './globals'
import { getServerEnv, isObjectStorageConfigured } from './lib/env'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Fails fast with a readable list of missing/invalid variables (names only, never values).
const env = getServerEnv()
const isLocalFileDb = env.DATABASE_URL.startsWith('file:')
const vercelProdUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : undefined
const vercelPreviewUrl = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined
const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  vercelProdUrl ||
  vercelPreviewUrl ||
  env.NEXT_PUBLIC_SITE_URL
).replace(/\/$/, '')
const allowedOrigins = Array.from(
  new Set([siteUrl, vercelProdUrl, vercelPreviewUrl].filter((u): u is string => Boolean(u))),
)

export default buildConfig({
  serverURL: siteUrl,
  secret: env.PAYLOAD_SECRET,

  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' — RE:GLASS Admin' },
    components: {
      graphics: {
        Logo: '@/components/admin/AdminBrand#AdminLogo',
        Icon: '@/components/admin/AdminBrand#AdminIcon',
      },
      beforeDashboard: ['@/components/admin/AdminKpiDashboard#AdminKpiDashboard'],
    },
    dateFormat: 'dd/MM/yyyy HH:mm',
    timezones: {
      defaultTimezone: 'Asia/Ho_Chi_Minh',
      supportedTimezones: [{ label: 'Giờ Việt Nam (GMT+7)', value: 'Asia/Ho_Chi_Minh' }],
    },
  },

  i18n: {
    supportedLanguages: { vi, en },
    fallbackLanguage: 'vi',
  },

  collections: [
    // Operations
    Bookings,
    BottleExchanges,
    Customers,
    // Workshops
    Workshops,
    WorkshopSessions,
    // Offers
    Vouchers,
    VoucherRedemptions,
    DiscountRules,
    // Shop
    Products,
    Orders,
    // Content
    Pages,
    Media,
    // System
    Users,
    AuditLogs,
  ],
  globals,
  endpoints,
  editor: lexicalEditor(),

  db: sqliteAdapter({
    client: {
      url: env.DATABASE_URL,
      authToken: env.DATABASE_AUTH_TOKEN,
    },
    // Migrations are the schema source of truth. `push` only when explicitly opted in (local prototyping).
    push: env.PAYLOAD_DB_PUSH,
    migrationDir: path.resolve(dirname, 'migrations'),
    // Local file DBs: wait on locks instead of failing immediately, and enable WAL.
    ...(isLocalFileDb ? { busyTimeout: 5000, wal: true } : {}),
    // Transactions intentionally left disabled (Payload's recommendation for SQLite/libSQL).
    // Concurrency-critical writes use atomic conditional statements — see src/services/sql.ts.
  }),

  // Graph QL is not used by RE:GLASS: disabled to reduce attack surface.
  graphQL: { disable: true },

  csrf: allowedOrigins,
  cors: allowedOrigins,

  upload: {
    limits: { fileSize: MAX_UPLOAD_BYTES },
  },

  sharp,

  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },

  plugins: [
    ...(isObjectStorageConfigured(env)
      ? [
          s3Storage({
            collections: { media: true },
            bucket: env.S3_BUCKET!,
            config: {
              endpoint: env.S3_ENDPOINT,
              region: env.S3_REGION ?? 'auto',
              forcePathStyle: true,
              credentials: {
                accessKeyId: env.S3_ACCESS_KEY_ID!,
                secretAccessKey: env.S3_SECRET_ACCESS_KEY!,
              },
            },
          }),
        ]
      : []),
  ],
})
