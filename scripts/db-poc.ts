/**
 * Payload ⇄ libSQL / Turso compatibility proof of concept.
 *
 * Usage (DISPOSABLE database only — never production):
 *   Local file :  DATABASE_URL=file:./data/poc.db npm run migrate && DATABASE_URL=file:./data/poc.db npm run db:poc
 *   Turso      :  DATABASE_URL=libsql://<poc-db>.turso.io DATABASE_AUTH_TOKEN=... npm run migrate
 *                 then the same env with `npm run db:poc`
 *
 * Writes a JSON report to data/db-poc-report.json. Cleans up its own records.
 */
import config from '@payload-config'
import fs from 'node:fs'
import path from 'node:path'
import { getPayload } from 'payload'

import { reserveSeats } from '@/services/sessions'
import { execute } from '@/services/sql'

const url = process.env.DATABASE_URL ?? ''
if (!/poc|test/i.test(url) && process.env.POC_ALLOW !== 'true') {
  console.error(
    'Refusing to run: DATABASE_URL must point to a disposable POC/test database (contain "poc" or "test"), or set POC_ALLOW=true.',
  )
  process.exit(2)
}

type Check = { name: string; ok: boolean; detail?: string; ms: number }
const checks: Check[] = []
async function check(name: string, fn: () => Promise<string | void>) {
  const t = Date.now()
  try {
    const detail = (await fn()) ?? undefined
    checks.push({ name, ok: true, detail, ms: Date.now() - t })
  } catch (err) {
    checks.push({
      name,
      ok: false,
      detail: err instanceof Error ? err.message : String(err),
      ms: Date.now() - t,
    })
  }
}
const assert = (cond: unknown, msg: string) => {
  if (!cond) throw new Error(msg)
}

const payload = await getPayload({ config })
const tag = `poc-${Date.now()}`
const cleanup: Array<() => Promise<unknown>> = []

await check('connectivity', async () => {
  const r = await execute(payload, 'SELECT sqlite_version() AS v')
  return `sqlite_version=${r.rows[0]?.v}; target=${url.startsWith('file:') ? 'local libSQL file' : 'remote libSQL/Turso'}`
})

await check('migrations applied', async () => {
  const r = await execute(payload, 'SELECT name FROM payload_migrations ORDER BY id')
  assert(r.rows.length > 0, 'no migrations recorded — run `npm run migrate` first')
  return r.rows.map((x) => x.name).join(', ')
})

let workshopId = 0
await check('CRUD + relationship (workshop → session)', async () => {
  const existing = await payload.find({
    collection: 'workshops',
    where: { tier: { equals: 'basic' } },
    limit: 1,
  })
  const w =
    existing.docs[0] ??
    (await payload.create({
      collection: 'workshops',
      data: {
        name: 'POC Basic',
        slug: `${tag}-basic`,
        tier: 'basic',
        price: 79000,
        isActive: true,
      },
    }))
  if (!existing.docs[0]) cleanup.push(() => payload.delete({ collection: 'workshops', id: w.id }))
  workshopId = w.id
  const s = await payload.create({
    collection: 'workshop-sessions',
    data: {
      workshop: w.id,
      startsAt: new Date(Date.now() + 86400e3).toISOString(),
      endsAt: new Date(Date.now() + 90000e3).toISOString(),
      capacity: 5,
      status: 'open',
    },
  })
  const read = await payload.findByID({ collection: 'workshop-sessions', id: s.id, depth: 1 })
  assert(
    typeof read.workshop === 'object' && read.workshop.id === w.id,
    'relationship not populated',
  )
  const upd = await payload.update({
    collection: 'workshop-sessions',
    id: s.id,
    data: { location: 'POC' },
  })
  assert(upd.location === 'POC', 'update failed')
  await payload.delete({ collection: 'workshop-sessions', id: s.id })
  const gone = await payload.find({
    collection: 'workshop-sessions',
    where: { id: { equals: s.id } },
  })
  assert(gone.totalDocs === 0, 'delete failed')
})

await check('unique constraint (customers.phone)', async () => {
  const phone = '09' + String(Date.now()).slice(-8)
  const c = await payload.create({ collection: 'customers', data: { fullName: 'POC', phone } })
  cleanup.push(() => payload.delete({ collection: 'customers', id: c.id }))
  let rejected = false
  try {
    await payload.create({ collection: 'customers', data: { fullName: 'POC 2', phone } })
  } catch {
    rejected = true
  }
  assert(rejected, 'duplicate phone was accepted')
})

await check('indexes present', async () => {
  const r = await execute(
    payload,
    "SELECT name FROM sqlite_master WHERE type='index' AND tbl_name IN ('bookings','vouchers','workshop_sessions')",
  )
  const names = r.rows.map((x) => String(x.name))
  for (const n of [
    'bookings_reference_idx',
    'bookings_idempotency_key_idx',
    'vouchers_code_idx',
    'workshop_sessions_starts_at_idx',
  ]) {
    assert(names.includes(n), `missing index ${n}`)
  }
  return `${names.length} indexes on critical tables`
})

await check('atomic batch transaction (libSQL batch rollback)', async () => {
  const client = (
    payload.db as unknown as { client: { batch: (s: unknown[], mode: string) => Promise<unknown> } }
  ).client
  const phone = '08' + String(Date.now()).slice(-8)
  let failed = false
  try {
    await client.batch(
      [
        { sql: 'INSERT INTO customers (full_name, phone) VALUES (?, ?)', args: ['POC tx', phone] },
        { sql: 'INSERT INTO table_that_does_not_exist VALUES (1)', args: [] },
      ],
      'write',
    )
  } catch {
    failed = true
  }
  const r = await execute(payload, 'SELECT COUNT(*) AS n FROM customers WHERE phone = ?', [phone])
  assert(failed && Number(r.rows[0]?.n) === 0, 'batch was not rolled back')
  return 'second statement failed → first rolled back'
})

await check('concurrent writes: 20 parallel seat reservations, capacity 5', async () => {
  const s = await payload.create({
    collection: 'workshop-sessions',
    data: {
      workshop: workshopId,
      startsAt: new Date(Date.now() + 86400e3).toISOString(),
      endsAt: new Date(Date.now() + 90000e3).toISOString(),
      capacity: 5,
      status: 'open',
    },
  })
  cleanup.push(() => payload.delete({ collection: 'workshop-sessions', id: s.id }))
  const results = await Promise.allSettled(
    Array.from({ length: 20 }, () => reserveSeats(payload, s.id, 1)),
  )
  const okCount = results.filter((r) => r.status === 'fulfilled').length
  const after = await payload.findByID({ collection: 'workshop-sessions', id: s.id })
  assert(
    okCount === 5 && after.bookedSeats === 5,
    `expected 5 successes, got ${okCount}; bookedSeats=${after.bookedSeats}`,
  )
  return `5/20 succeeded, bookedSeats=${after.bookedSeats}`
})

await check('auth operations (create user, login, session, delete)', async () => {
  const email = `${tag}@example.test`
  const password = `Poc-${tag}-Aa1!`
  const u = await payload.create({
    collection: 'users',
    data: { email, password, name: 'POC', roles: ['staff'], status: 'active' },
  })
  cleanup.push(() => payload.delete({ collection: 'users', id: u.id }))
  const login = await payload.login({ collection: 'users', data: { email, password } })
  assert(login.token && login.user?.id === u.id, 'login failed')
  let wrongRejected = false
  try {
    await payload.login({ collection: 'users', data: { email, password: 'wrong-password' } })
  } catch {
    wrongRejected = true
  }
  assert(wrongRejected, 'wrong password accepted')
})

for (const fn of cleanup.reverse()) await fn().catch(() => undefined)

const report = {
  target: url.startsWith('file:') ? 'local-libsql-file' : 'remote-libsql',
  ranAt: new Date().toISOString(),
  payloadVersion: '3.94.2',
  passed: checks.filter((c) => c.ok).length,
  failed: checks.filter((c) => !c.ok).length,
  checks,
}
fs.mkdirSync(path.resolve('data'), { recursive: true })
fs.writeFileSync(path.resolve('data/db-poc-report.json'), JSON.stringify(report, null, 2))
for (const c of checks)
  console.log(`${c.ok ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? ` — ${c.detail}` : ''} (${c.ms}ms)`)
console.log(`\n${report.passed} passed, ${report.failed} failed → data/db-poc-report.json`)
await payload.destroy?.()
process.exit(report.failed ? 1 : 0)
