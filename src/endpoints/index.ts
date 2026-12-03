import type { Endpoint, PayloadRequest, Where } from 'payload'
import { z } from 'zod'

import { isManager, isOperations } from '@/access/roles'
import { estimateQuote, PricingError } from '@/lib/pricing'
import { clientIp, LIMITS, rateLimit } from '@/lib/rate-limit'
import { normalizeVietnamesePhone } from '@/lib/references'
import { cancelBooking, confirmBooking, createBooking } from '@/services/bookings'
import { ServiceError } from '@/services/errors'
import { verifyExchange } from '@/services/exchanges'
import { exportBookingsCsv } from '@/services/exports'
import { listUpcomingSessions } from '@/services/sessions'
import { checkVoucher, getActiveDiscountRules, issueVoucherForExchange } from '@/services/vouchers'
import {
  cancelBookingSchema,
  createBookingSchema,
  formatZodError,
  issueVoucherSchema,
  quoteSchema,
  validateVoucherSchema,
  verifyExchangeSchema,
} from '@/validators'

/**
 * Custom business endpoints, mounted by Payload under /api.
 * Contracts are documented in docs/API.md. All responses are JSON:
 *   success → { data: ... }
 *   failure → { error: { code, message, details? } }
 * Internal errors never expose stack traces or messages.
 */

const NO_STORE = { 'Cache-Control': 'no-store' }

function ok(data: unknown, init: ResponseInit = {}) {
  return Response.json({ data }, { ...init, headers: { ...NO_STORE, ...(init.headers ?? {}) } })
}

function fail(
  status: number,
  code: string,
  message: string,
  details?: unknown,
  headers: HeadersInit = {},
) {
  return Response.json(
    { error: { code, message, ...(details ? { details } : {}) } },
    { status, headers: { ...NO_STORE, ...headers } },
  )
}

function limited(req: PayloadRequest, bucket: keyof typeof LIMITS, scope = '') {
  const { limit, windowMs } = LIMITS[bucket]
  const key = `${bucket}:${scope || clientIp(req.headers)}`
  const r = rateLimit(key, limit, windowMs)
  return r.ok
    ? null
    : fail(429, 'RATE_LIMITED', 'Bạn thao tác quá nhanh. Vui lòng thử lại sau.', undefined, {
        'Retry-After': String(r.retryAfterSeconds),
      })
}

async function readJson(req: PayloadRequest): Promise<unknown> {
  const type = req.headers.get('content-type') ?? ''
  if (!type.includes('application/json'))
    throw new ServiceError('VALIDATION', 'Content-Type phải là application/json')
  try {
    return await req.json!()
  } catch {
    throw new ServiceError('VALIDATION', 'Dữ liệu JSON không hợp lệ')
  }
}

function idParam(req: PayloadRequest): number {
  const id = Number(req.routeParams?.id)
  if (!Number.isSafeInteger(id) || id <= 0) throw new ServiceError('VALIDATION', 'ID không hợp lệ')
  return id
}

/** Wraps a handler with uniform, safe error mapping. */
const handle =
  (fn: (req: PayloadRequest) => Promise<Response>) =>
  async (req: PayloadRequest): Promise<Response> => {
    try {
      return await fn(req)
    } catch (err) {
      if (err instanceof ServiceError) return fail(err.status, err.code, err.message, err.details)
      if (err instanceof z.ZodError)
        return fail(400, 'VALIDATION', 'Dữ liệu không hợp lệ', formatZodError(err))
      if (err instanceof PricingError) return fail(400, 'VALIDATION', err.message)
      req.payload.logger.error({ err, msg: `[api] ${req.method} ${req.pathname ?? ''} failed` })
      return fail(500, 'INTERNAL', 'Đã có lỗi xảy ra. Vui lòng thử lại sau.')
    }
  }

const requireOperations = (req: PayloadRequest) => {
  if (!req.user) throw new ServiceError('UNAUTHORIZED', 'Cần đăng nhập')
  if (!isOperations(req.user)) throw new ServiceError('FORBIDDEN', 'Không có quyền')
}

// ---------------------------------------------------------------------------
// Public endpoints
// ---------------------------------------------------------------------------

const listWorkshops: Endpoint = {
  path: '/public/workshops',
  method: 'get',
  handler: handle(async (req) => {
    const rl = limited(req, 'publicRead')
    if (rl) return rl
    const res = await req.payload.find({
      collection: 'workshops',
      where: { isActive: { equals: true } },
      sort: 'sortOrder',
      depth: 1,
      limit: 50,
      overrideAccess: false, // public visitor
      select: {
        name: true,
        slug: true,
        tier: true,
        summary: true,
        price: true,
        durationMinutes: true,
        includedMaterials: true,
        featuredImage: true,
        seo: true,
      },
    })
    return ok(res.docs, {
      headers: {
        'Cache-Control': 'public, max-age=60, s-maxage=300, stale-while-revalidate=600',
      },
    })
  }),
}

const workshopAvailability: Endpoint = {
  path: '/public/workshops/:id/sessions',
  method: 'get',
  handler: handle(async (req) => {
    const rl = limited(req, 'publicRead')
    if (rl) return rl
    const id = idParam(req)
    return ok(await listUpcomingSessions(req.payload, id))
  }),
}

const quote: Endpoint = {
  path: '/public/quote',
  method: 'post',
  handler: handle(async (req) => {
    const rl = limited(req, 'publicRead')
    if (rl) return rl
    const input = quoteSchema.parse(await readJson(req))
    const [workshop, { rules }] = await Promise.all([
      req.payload
        .findByID({
          collection: 'workshops',
          id: input.workshopId,
          depth: 0,
          overrideAccess: false,
        })
        .catch(() => null),
      getActiveDiscountRules(req.payload),
    ])
    if (!workshop) throw new ServiceError('NOT_FOUND', 'Không tìm thấy gói workshop')
    const q = estimateQuote({
      unitPrice: workshop.price,
      participants: input.participants,
      declaredBottles: input.declaredBottles,
      bringsBottles: input.bringsBottles,
      rules,
    })
    return ok({
      ...q,
      note: 'Giá tạm tính. Ưu đãi chính thức được xác nhận sau khi nhân viên kiểm tra chai.',
    })
  }),
}

const createBookingEndpoint: Endpoint = {
  path: '/public/bookings',
  method: 'post',
  handler: handle(async (req) => {
    const rl = limited(req, 'bookingCreate')
    if (rl) return rl
    const body = await readJson(req)
    const parsed = createBookingSchema.safeParse(body)
    if (!parsed.success)
      return fail(400, 'VALIDATION', 'Dữ liệu không hợp lệ', formatZodError(parsed.error))
    if (parsed.data.website) return fail(400, 'VALIDATION', 'Dữ liệu không hợp lệ') // honeypot
    const result = await createBooking(req.payload, parsed.data, req)
    return ok(result, { status: result.replayed ? 200 : 201 })
  }),
}

const validateVoucher: Endpoint = {
  path: '/public/vouchers/validate',
  method: 'post',
  handler: handle(async (req) => {
    const rl = limited(req, 'voucherValidate')
    if (rl) return rl
    const input = validateVoucherSchema.parse(await readJson(req))
    let customerId: number | null | undefined
    if (input.phone) {
      const phone = normalizeVietnamesePhone(input.phone)
      const c = phone
        ? (
            await req.payload.find({
              collection: 'customers',
              where: { phone: { equals: phone } },
              limit: 1,
              depth: 0,
              overrideAccess: true,
            })
          ).docs[0]
        : undefined
      customerId = c?.id ?? null
    }
    const result = await checkVoucher(req.payload, input.code, {
      customerId: customerId ?? undefined,
    })
    return ok(result)
  }),
}

// ---------------------------------------------------------------------------
// Staff endpoints (Payload auth: cookie with CSRF origin check, or JWT/API key)
// ---------------------------------------------------------------------------

const verifyExchangeEndpoint: Endpoint = {
  path: '/staff/bottle-exchanges/:id/verify',
  method: 'post',
  handler: handle(async (req) => {
    requireOperations(req)
    const rl = limited(req, 'staffAction', `u${req.user!.id}`)
    if (rl) return rl
    const input = verifyExchangeSchema.parse(await readJson(req))
    const doc = await verifyExchange(req, idParam(req), input)
    return ok({
      id: doc.id,
      reference: doc.reference,
      status: doc.status,
      acceptedQuantity: doc.acceptedQuantity,
    })
  }),
}

const issueVoucherEndpoint: Endpoint = {
  path: '/staff/bottle-exchanges/:id/issue-voucher',
  method: 'post',
  handler: handle(async (req) => {
    requireOperations(req)
    const rl = limited(req, 'staffAction', `u${req.user!.id}`)
    if (rl) return rl
    const input = issueVoucherSchema.parse(await readJson(req).catch(() => ({})))
    const v = await issueVoucherForExchange(req, idParam(req), { expiresAt: input.expiresAt })
    return ok(
      { id: v.id, code: v.code, discountAmount: v.discountAmount, expiresAt: v.expiresAt ?? null },
      { status: 201 },
    )
  }),
}

const confirmBookingEndpoint: Endpoint = {
  path: '/staff/bookings/:id/confirm',
  method: 'post',
  handler: handle(async (req) => {
    requireOperations(req)
    const b = await confirmBooking(req, idParam(req))
    return ok({ id: b.id, reference: b.reference, status: b.status })
  }),
}

const cancelBookingEndpoint: Endpoint = {
  path: '/staff/bookings/:id/cancel',
  method: 'post',
  handler: handle(async (req) => {
    requireOperations(req)
    const input = cancelBookingSchema.parse(await readJson(req).catch(() => ({})))
    const b = await cancelBooking(req, idParam(req), input.reason)
    return ok({ id: b.id, reference: b.reference, status: b.status })
  }),
}

const exportBookings: Endpoint = {
  path: '/staff/exports/bookings.csv',
  method: 'get',
  handler: handle(async (req) => {
    if (!req.user) throw new ServiceError('UNAUTHORIZED', 'Cần đăng nhập')
    if (!isManager(req.user)) throw new ServiceError('FORBIDDEN', 'Không có quyền xuất dữ liệu')
    const rl = limited(req, 'export', `u${req.user.id}`)
    if (rl) return rl
    const where = (req.query?.where ?? undefined) as Where | undefined
    const { csv } = await exportBookingsCsv(req, where)
    const stamp = new Date().toISOString().slice(0, 10)
    return new Response(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="reglass-bookings-${stamp}.csv"`,
        'X-Content-Type-Options': 'nosniff',
        ...NO_STORE,
      },
    })
  }),
}

export const endpoints: Endpoint[] = [
  listWorkshops,
  workshopAvailability,
  quote,
  createBookingEndpoint,
  validateVoucher,
  verifyExchangeEndpoint,
  issueVoucherEndpoint,
  confirmBookingEndpoint,
  cancelBookingEndpoint,
  exportBookings,
]
