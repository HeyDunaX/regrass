import { randomUUID } from 'node:crypto'

import config from '@payload-config'
import { createLocalReq, getPayload, type Payload } from 'payload'

import type { Role } from '@/access/roles'
import { seed } from '@/seed/seed'
import type { CreateBookingInput } from '@/validators'

let payloadPromise: Promise<Payload> | undefined
let seeded = false

export async function getTestPayload(): Promise<Payload> {
  payloadPromise ??= getPayload({ config })
  const payload = await payloadPromise
  if (!seeded) {
    await seed(payload, () => undefined)
    // The very first user is auto-promoted to Super Admin (bootstrap rule). Create it up front
    // so role-specific test users get exactly the roles they ask for.
    const users = await payload.count({ collection: 'users' })
    if (users.totalDocs === 0) {
      await payload.create({
        collection: 'users',
        data: {
          email: 'bootstrap@reglass.test',
          password: `Bootstrap-${randomUUID()}`,
          name: 'Bootstrap',
          roles: ['super-admin'],
          status: 'active',
        },
        context: { skipAudit: true },
      })
    }
    seeded = true
  }
  return payload
}

let counter = 0
export const uniquePhone = () => `09${String(Date.now() + ++counter).slice(-8)}`

export async function createStaff(
  payload: Payload,
  roles: Role[],
  status: 'active' | 'disabled' = 'active',
) {
  const email = `${roles.join('-')}-${randomUUID().slice(0, 8)}@reglass.test`
  const password = `Test-${randomUUID()}`
  const user = await payload.create({
    collection: 'users',
    data: { email, password, name: `Test ${roles.join(',')}`, roles, status },
    context: { skipAudit: true },
  })
  return { user: { ...user, collection: 'users' as const }, email, password }
}

/** A PayloadRequest acting as `user` (or anonymous when undefined). */
export async function reqAs(
  payload: Payload,
  user?: Awaited<ReturnType<typeof createStaff>>['user'],
) {
  return createLocalReq({ user: user as never }, payload)
}

export async function getWorkshop(
  payload: Payload,
  tier: 'basic' | 'flower' | 'premium' = 'flower',
) {
  const res = await payload.find({
    collection: 'workshops',
    where: { tier: { equals: tier } },
    limit: 1,
  })
  return res.docs[0]!
}

export async function createSession(
  payload: Payload,
  opts: {
    capacity?: number
    status?: 'open' | 'draft' | 'closed'
    tier?: 'basic' | 'flower' | 'premium'
    daysAhead?: number
  } = {},
) {
  const workshop = await getWorkshop(payload, opts.tier ?? 'flower')
  const start = Date.now() + (opts.daysAhead ?? 7) * 86_400_000
  return payload.create({
    collection: 'workshop-sessions',
    data: {
      workshop: workshop.id,
      startsAt: new Date(start).toISOString(),
      endsAt: new Date(start + 2 * 3_600_000).toISOString(),
      capacity: opts.capacity ?? 10,
      status: opts.status ?? 'open',
    },
    context: { skipAudit: true },
  })
}

export function bookingInput(
  sessionId: number,
  overrides: Partial<CreateBookingInput> & { phone?: string; fullName?: string } = {},
): CreateBookingInput {
  const { phone, fullName, ...rest } = overrides
  return {
    sessionId,
    participants: 1,
    customer: { fullName: fullName ?? 'Nguyễn Văn Thử', phone: phone ?? uniquePhone() },
    idempotencyKey: randomUUID(),
    ...rest,
  }
}

/** Creates a customer + verified exchange with `accepted` bottles, returns ids. */
export async function createVerifiedExchange(
  payload: Payload,
  staff: Awaited<ReturnType<typeof createStaff>>['user'],
  accepted: number,
  opts: { phone?: string; requested?: number } = {},
) {
  const customer = await payload.create({
    collection: 'customers',
    data: { fullName: 'Khách Đổi Chai', phone: opts.phone ?? uniquePhone() },
    context: { skipAudit: true },
  })
  const exchange = await payload.create({
    collection: 'bottle-exchanges',
    data: {
      customer: customer.id,
      method: 'exchange-for-discount',
      requestedQuantity: opts.requested ?? accepted,
      status: 'requested',
    },
    overrideAccess: false,
    user: staff,
  })
  const verified = await payload.update({
    collection: 'bottle-exchanges',
    id: exchange.id,
    data: {
      acceptedQuantity: accepted,
      rejectedQuantity: 0,
      status: accepted > 0 ? 'verified' : 'rejected',
    },
    overrideAccess: false,
    user: staff,
  })
  return { customer, exchange: verified }
}
