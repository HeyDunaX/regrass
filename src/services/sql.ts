import type { Payload } from 'payload'

/**
 * Minimal access to the libSQL client owned by Payload's SQLite adapter.
 *
 * Why raw SQL here? Payload's SQLite adapter runs with transactions disabled
 * (official recommendation), so multi-step Local API writes are NOT atomic.
 * Concurrency-critical state changes (seat reservation, voucher claim, voucher
 * issuance) are therefore done with SINGLE conditional `UPDATE … RETURNING`
 * statements, which SQLite / Turso execute atomically. Tables are still owned
 * and migrated by Payload — we never define a second schema.
 *
 * Table/column names follow Payload's snake_case convention and are verified
 * by tests/int/schema.int.spec.ts.
 */

type Row = Record<string, unknown>
type LibsqlLikeClient = {
  execute: (stmt: { sql: string; args: (string | number | null)[] }) => Promise<{
    rows: Row[]
    rowsAffected: number
  }>
}

export function getClient(payload: Payload): LibsqlLikeClient {
  const client = (payload.db as unknown as { client?: LibsqlLikeClient }).client
  if (!client) throw new Error('SQLite/libSQL client is not initialized')
  return client
}

export async function execute(
  payload: Payload,
  sql: string,
  args: (string | number | null)[] = [],
): Promise<{ rows: Row[]; rowsAffected: number }> {
  return getClient(payload).execute({ sql, args })
}

export const nowIso = () => new Date().toISOString()

export const TABLES = {
  sessions: 'workshop_sessions',
  vouchers: 'vouchers',
  bookings: 'bookings',
  exchanges: 'bottle_exchanges',
} as const
