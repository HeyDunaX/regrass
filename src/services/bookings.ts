import type { Payload, PayloadRequest } from 'payload'

import { isOperations } from '@/access/roles'
import { calculateQuote } from '@/lib/pricing'
import { newBookingReference } from '@/lib/references'
import type { CreateBookingInput } from '@/validators'

import { ServiceError } from './errors'
import { releaseSeats, reserveSeats } from './sessions'
import { execute, nowIso, TABLES } from './sql'
import { claimVoucher, unclaimVoucher } from './vouchers'

export type PublicBookingResult = {
  reference: string
  status: string
  paymentStatus: string
  workshopName: string
  sessionStartsAt: string
  participants: number
  unitPrice: number
  subtotal: number
  discountAmount: number
  total: number
  currency: 'VND'
  replayed: boolean
}

type BookingDoc = {
  id: number
  reference: string
  status: string
  paymentStatus: string
  participants: number
  unitPrice: number
  subtotal: number
  discountAmount: number
  total: number
  sessionStartsAt?: string | null
  workshop: number | { id: number; name?: string }
}

async function toPublicResult(
  payload: Payload,
  b: BookingDoc,
  replayed: boolean,
): Promise<PublicBookingResult> {
  let workshopName = typeof b.workshop === 'object' ? b.workshop.name : undefined
  if (!workshopName) {
    const w = await payload.findByID({
      collection: 'workshops',
      id: typeof b.workshop === 'object' ? b.workshop.id : b.workshop,
      depth: 0,
      overrideAccess: true,
    })
    workshopName = w.name
  }
  return {
    reference: b.reference,
    status: b.status,
    paymentStatus: b.paymentStatus,
    workshopName: workshopName ?? '',
    sessionStartsAt: b.sessionStartsAt ?? '',
    participants: b.participants,
    unitPrice: b.unitPrice,
    subtotal: b.subtotal,
    discountAmount: b.discountAmount,
    total: b.total,
    currency: 'VND',
    replayed,
  }
}

async function findByIdempotencyKey(payload: Payload, key: string) {
  const existing = await payload.find({
    collection: 'bookings',
    where: { idempotencyKey: { equals: key } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    showHiddenFields: true,
  })
  return existing.docs[0] as BookingDoc | undefined
}

async function findOrCreateCustomer(
  payload: Payload,
  input: CreateBookingInput['customer'],
  req?: PayloadRequest,
): Promise<{ id: number; fullName: string; phone: string }> {
  const find = async () =>
    (
      await payload.find({
        collection: 'customers',
        where: { phone: { equals: input.phone } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })
    ).docs[0]
  const existing = await find()
  // Existing customer records are NOT modified by anonymous submissions.
  if (existing) return { id: existing.id, fullName: existing.fullName, phone: existing.phone }
  try {
    const created = await payload.create({
      collection: 'customers',
      data: { fullName: input.fullName, phone: input.phone, email: input.email },
      overrideAccess: true,
      context: { skipAudit: true },
      req,
    })
    return { id: created.id, fullName: created.fullName, phone: created.phone }
  } catch (err) {
    const again = await find() // concurrent first booking for the same phone
    if (again) return { id: again.id, fullName: again.fullName, phone: again.phone }
    throw err
  }
}

/**
 * Creates a booking from an UNTRUSTED public request.
 *
 * - Price comes from the Workshops collection, never from the client.
 * - Seats are reserved atomically (no overbooking under concurrency).
 * - A voucher is claimed atomically (no double redemption).
 * - Retry-safe via `idempotencyKey`.
 * - On any failure after a reservation/claim, compensating actions run.
 */
export async function createBooking(
  payload: Payload,
  input: CreateBookingInput,
  req?: PayloadRequest,
): Promise<PublicBookingResult> {
  const replay = await findByIdempotencyKey(payload, input.idempotencyKey)
  if (replay) return toPublicResult(payload, replay, true)

  const session = await payload
    .findByID({
      collection: 'workshop-sessions',
      id: input.sessionId,
      depth: 1,
      overrideAccess: true,
    })
    .catch(() => null)
  if (!session) throw new ServiceError('NOT_FOUND', 'Không tìm thấy buổi workshop')
  const workshop = typeof session.workshop === 'object' ? session.workshop : null
  if (!workshop || !workshop.isActive) {
    throw new ServiceError('SESSION_UNAVAILABLE', 'Gói workshop này hiện không mở bán')
  }

  const customer = await findOrCreateCustomer(payload, input.customer, req)

  let seatsReserved = false
  let claimed: Awaited<ReturnType<typeof claimVoucher>> | null = null
  try {
    await reserveSeats(payload, session.id, input.participants)
    seatsReserved = true

    if (input.voucherCode) claimed = await claimVoucher(payload, input.voucherCode, customer.id)

    const quote = calculateQuote({
      unitPrice: workshop.price,
      participants: input.participants,
      discountAmount: claimed?.discountAmount ?? 0,
    })

    const booking = await payload.create({
      collection: 'bookings',
      data: {
        reference: newBookingReference(),
        status: 'pending',
        paymentStatus: 'unpaid',
        customer: customer.id,
        customerName: customer.fullName,
        customerPhone: customer.phone,
        session: session.id,
        workshop: workshop.id,
        workshopTier: workshop.tier,
        sessionStartsAt: session.startsAt,
        participants: quote.participants,
        unitPrice: quote.unitPrice,
        subtotal: quote.subtotal,
        discountAmount: quote.discountAmount,
        total: quote.total,
        currency: 'VND',
        voucher: claimed?.id,
        bottleExchange: claimed?.bottleExchangeId ?? undefined,
        acceptedBottles: claimed?.acceptedBottles ?? 0,
        customerNote: input.customerNote,
        source: 'web',
        idempotencyKey: input.idempotencyKey,
      },
      overrideAccess: true, // collection denies external create; this is the only writer
      context: { fromService: true },
      req,
    })

    if (claimed) {
      await payload.create({
        collection: 'voucher-redemptions',
        data: {
          voucher: claimed.id,
          booking: booking.id,
          discountAmount: quote.discountAmount,
          redeemedAt: nowIso(),
          status: 'applied',
        },
        overrideAccess: true,
        req,
      })
    }
    return toPublicResult(
      payload,
      { ...booking, workshop: { id: workshop.id, name: workshop.name } } as BookingDoc,
      false,
    )
  } catch (err) {
    if (claimed) await unclaimVoucher(payload, claimed.id).catch(() => undefined)
    if (seatsReserved)
      await releaseSeats(payload, session.id, input.participants).catch(() => undefined)

    // Concurrent duplicate submission with the same idempotency key → return the winner.
    const winner = await findByIdempotencyKey(payload, input.idempotencyKey).catch(() => undefined)
    if (winner) return toPublicResult(payload, winner, true)
    throw err
  }
}

/**
 * Side effects of a cancellation, exactly once per booking (guarded by an
 * atomic flag): release seats and flag any voucher redemption for review.
 * Voucher reinstatement on cancellation is an UNCONFIRMED policy — not automatic.
 */
export async function onBookingCancelled(
  payload: Payload,
  bookingId: number,
  req?: PayloadRequest,
): Promise<void> {
  const flip = await execute(
    payload,
    `UPDATE ${TABLES.bookings} SET seats_released = 1
      WHERE id = ? AND COALESCE(seats_released, 0) = 0
      RETURNING session_id, participants`,
    [bookingId],
  )
  const row = flip.rows[0]
  if (!row) return
  await releaseSeats(payload, Number(row.session_id), Number(row.participants))

  const redemptions = await payload.find({
    collection: 'voucher-redemptions',
    where: { booking: { equals: bookingId } },
    depth: 0,
    overrideAccess: true,
    req,
  })
  for (const r of redemptions.docs) {
    await payload.update({
      collection: 'voucher-redemptions',
      id: r.id,
      data: { status: 'booking-cancelled' },
      overrideAccess: true,
      req,
    })
  }
}

async function transition(
  req: PayloadRequest,
  bookingId: number,
  data: { status: 'confirmed' | 'cancelled'; cancellationReason?: string },
) {
  if (!req.user) throw new ServiceError('UNAUTHORIZED', 'Cần đăng nhập')
  if (!isOperations(req.user)) throw new ServiceError('FORBIDDEN', 'Không có quyền')
  try {
    // Runs collection access + transition validation hooks as this user.
    return await req.payload.update({
      collection: 'bookings',
      id: bookingId,
      data,
      overrideAccess: false,
      user: req.user,
      req,
    })
  } catch (err) {
    const e = err as { status?: number; message?: string; name?: string }
    if (e.name === 'ValidationError')
      throw new ServiceError('INVALID_TRANSITION', 'Không thể chuyển trạng thái đơn này')
    if (e.status === 404) throw new ServiceError('NOT_FOUND', 'Không tìm thấy đăng ký')
    if (e.status === 403) throw new ServiceError('FORBIDDEN', 'Không có quyền')
    throw err
  }
}

export const confirmBooking = (req: PayloadRequest, bookingId: number) =>
  transition(req, bookingId, { status: 'confirmed' })

export const cancelBooking = (req: PayloadRequest, bookingId: number, reason?: string) =>
  transition(req, bookingId, { status: 'cancelled', cancellationReason: reason })
