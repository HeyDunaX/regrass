import type { Payload } from 'payload'

import { ServiceError } from './errors'
import { execute, nowIso, TABLES } from './sql'

export type SessionAvailability = {
  id: number
  workshop: number
  startsAt: string
  endsAt: string
  capacity: number
  bookedSeats: number
  remainingSeats: number
  status: string
  location: string | null
  isBookable: boolean
}

/**
 * Atomically reserves `seats` on an open, future session. Fails if the
 * reservation would exceed capacity. Safe under concurrent requests.
 */
export async function reserveSeats(
  payload: Payload,
  sessionId: number,
  seats: number,
): Promise<void> {
  if (!Number.isSafeInteger(seats) || seats < 1) {
    throw new ServiceError('VALIDATION', 'Số người không hợp lệ')
  }
  const res = await execute(
    payload,
    `UPDATE ${TABLES.sessions}
        SET booked_seats = COALESCE(booked_seats, 0) + ?
      WHERE id = ?
        AND status = 'open'
        AND starts_at > ?
        AND COALESCE(booked_seats, 0) + ? <= capacity
      RETURNING booked_seats`,
    [seats, sessionId, nowIso(), seats],
  )
  if (res.rows.length === 1) return

  // Explain why, without leaking anything sensitive.
  const check = await execute(
    payload,
    `SELECT status, starts_at, capacity, COALESCE(booked_seats, 0) AS booked FROM ${TABLES.sessions} WHERE id = ?`,
    [sessionId],
  )
  const row = check.rows[0]
  if (!row) throw new ServiceError('NOT_FOUND', 'Không tìm thấy buổi workshop')
  if (row.status !== 'open' || String(row.starts_at) <= nowIso()) {
    throw new ServiceError('SESSION_UNAVAILABLE', 'Buổi workshop này hiện không nhận đăng ký')
  }
  const remaining = Math.max(0, Number(row.capacity) - Number(row.booked))
  throw new ServiceError('SESSION_FULL', `Buổi workshop chỉ còn ${remaining} chỗ`, { remaining })
}

/** Releases seats (never below zero). Used by cancellation and compensation. */
export async function releaseSeats(
  payload: Payload,
  sessionId: number,
  seats: number,
): Promise<void> {
  await execute(
    payload,
    `UPDATE ${TABLES.sessions}
        SET booked_seats = MAX(COALESCE(booked_seats, 0) - ?, 0)
      WHERE id = ?`,
    [seats, sessionId],
  )
}

export function toAvailability(doc: {
  id: number
  workshop: number | { id: number }
  startsAt: string
  endsAt: string
  capacity: number
  bookedSeats?: number | null
  status: string
  location?: string | null
}): SessionAvailability {
  const booked = doc.bookedSeats ?? 0
  const remaining = Math.max(0, doc.capacity - booked)
  return {
    id: doc.id,
    workshop: typeof doc.workshop === 'object' ? doc.workshop.id : doc.workshop,
    startsAt: doc.startsAt,
    endsAt: doc.endsAt,
    capacity: doc.capacity,
    bookedSeats: booked,
    remainingSeats: remaining,
    status: doc.status,
    location: doc.location ?? null,
    isBookable: doc.status === 'open' && remaining > 0 && new Date(doc.startsAt) > new Date(),
  }
}

/** Public availability for a workshop's upcoming sessions (respects public access rules). */
export async function listUpcomingSessions(payload: Payload, workshopId: number) {
  const result = await payload.find({
    collection: 'workshop-sessions',
    where: {
      and: [
        { workshop: { equals: workshopId } },
        { startsAt: { greater_than: nowIso() } },
        { status: { in: ['open', 'closed'] } },
      ],
    },
    sort: 'startsAt',
    limit: 100,
    depth: 0,
    overrideAccess: false, // public visitor
  })
  return result.docs.map((d) => toAvailability(d as never))
}

/**
 * Fetches all upcoming open/closed sessions across every workshop in a single query
 * and groups them by workshop ID (avoids N+1 queries on listing, detail & booking pages).
 */
export async function listAllUpcomingSessions(
  payload: Payload,
): Promise<Record<number, SessionAvailability[]>> {
  const result = await payload.find({
    collection: 'workshop-sessions',
    where: {
      and: [{ startsAt: { greater_than: nowIso() } }, { status: { in: ['open', 'closed'] } }],
    },
    sort: 'startsAt',
    limit: 200,
    depth: 0,
    overrideAccess: false, // public visitor
  })
  const grouped: Record<number, SessionAvailability[]> = {}
  for (const doc of result.docs) {
    const avail = toAvailability(doc as never)
    ;(grouped[avail.workshop] ??= []).push(avail)
  }
  return grouped
}
