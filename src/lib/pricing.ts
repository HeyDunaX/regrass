/**
 * RE:GLASS pricing & bottle-discount rules — PURE functions, no I/O.
 *
 * This module is the single code-level source of the pricing rules. It is
 * shared by the backend services (final authority) and the frontend estimator
 * (estimate only). All money values are integer VND.
 *
 * Source: docs/REGLASS_Doi_Chai_Uu_Dai.md §3 (latest discount table).
 */

export const CURRENCY = 'VND' as const

export const WORKSHOP_TIERS = ['basic', 'flower', 'premium'] as const
export type WorkshopTier = (typeof WORKSHOP_TIERS)[number]

/** Default per-person prices used for seed data. The DB (Workshops.price) is authoritative at runtime. */
export const DEFAULT_WORKSHOP_PRICES: Record<WorkshopTier, number> = {
  basic: 79_000,
  flower: 119_000,
  premium: 159_000,
}

/**
 * Hard ceiling on the bottle discount per booking under the current proposed policy.
 * Enforced in code even if a Discount Rule in the CMS is misconfigured.
 */
export const MAX_BOTTLE_DISCOUNT_PER_BOOKING = 25_000

/** Upper bound for any quantity input, to reject absurd values early. */
export const MAX_QUANTITY_INPUT = 1_000
export const MAX_PARTICIPANTS_PER_BOOKING = 20

export type DiscountRule = {
  minBottles: number
  /** Inclusive. `null`/undefined means "and above". */
  maxBottles?: number | null
  discountAmount: number
  version?: number
}

/** Default discount table (seeded into the Discount Rules collection, version 1). */
export const DEFAULT_DISCOUNT_RULES: readonly DiscountRule[] = [
  { minBottles: 0, maxBottles: 0, discountAmount: 0, version: 1 },
  { minBottles: 1, maxBottles: 1, discountAmount: 5_000, version: 1 },
  { minBottles: 2, maxBottles: 2, discountAmount: 10_000, version: 1 },
  { minBottles: 3, maxBottles: 3, discountAmount: 15_000, version: 1 },
  { minBottles: 4, maxBottles: 4, discountAmount: 20_000, version: 1 },
  { minBottles: 5, maxBottles: null, discountAmount: 25_000, version: 1 },
]

export class PricingError extends Error {
  constructor(
    public readonly code:
      | 'INVALID_QUANTITY'
      | 'INVALID_PARTICIPANTS'
      | 'INVALID_PRICE'
      | 'NO_MATCHING_RULE'
      | 'INVALID_RULES',
    message: string,
  ) {
    super(message)
    this.name = 'PricingError'
  }
}

export function assertNonNegativeInteger(value: unknown, field = 'Số lượng'): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) {
    throw new PricingError('INVALID_QUANTITY', `${field} phải là số nguyên không âm`)
  }
  if (value > MAX_QUANTITY_INPUT) {
    throw new PricingError('INVALID_QUANTITY', `${field} vượt quá giới hạn cho phép`)
  }
  return value
}

export function assertValidRules(rules: readonly DiscountRule[]): void {
  if (rules.length === 0) throw new PricingError('INVALID_RULES', 'Chưa cấu hình bảng ưu đãi')
  for (const r of rules) {
    if (
      !Number.isSafeInteger(r.minBottles) ||
      r.minBottles < 0 ||
      !Number.isSafeInteger(r.discountAmount) ||
      r.discountAmount < 0 ||
      (r.maxBottles != null && (!Number.isSafeInteger(r.maxBottles) || r.maxBottles < r.minBottles))
    ) {
      throw new PricingError('INVALID_RULES', 'Bảng ưu đãi không hợp lệ')
    }
  }
}

/**
 * Discount (VND) for a number of STAFF-VERIFIED accepted bottles.
 * Never call this with a customer-declared quantity to issue a real voucher.
 */
export function getBottleDiscount(
  acceptedBottles: number,
  rules: readonly DiscountRule[] = DEFAULT_DISCOUNT_RULES,
): number {
  const qty = assertNonNegativeInteger(acceptedBottles, 'Số chai')
  assertValidRules(rules)
  // Most specific rule wins: highest minBottles that matches.
  const match = [...rules]
    .sort((a, b) => b.minBottles - a.minBottles)
    .find((r) => qty >= r.minBottles && (r.maxBottles == null || qty <= r.maxBottles))
  if (!match) throw new PricingError('NO_MATCHING_RULE', `Không có mức ưu đãi cho ${qty} chai`)
  return Math.min(match.discountAmount, MAX_BOTTLE_DISCOUNT_PER_BOOKING)
}

export type QuoteInput = {
  unitPrice: number
  participants: number
  /** Discount already determined server-side (e.g. from a verified voucher). */
  discountAmount?: number
}

export type Quote = {
  unitPrice: number
  participants: number
  subtotal: number
  discountAmount: number
  total: number
  currency: typeof CURRENCY
}

/**
 * Discount applies ONCE per booking (not per participant), and never makes the
 * total negative. See BUSINESS_RULES.md (proposed policy, pending owner approval).
 */
export function calculateQuote({ unitPrice, participants, discountAmount = 0 }: QuoteInput): Quote {
  if (!Number.isSafeInteger(unitPrice) || unitPrice < 0) {
    throw new PricingError('INVALID_PRICE', 'Giá không hợp lệ')
  }
  if (
    !Number.isSafeInteger(participants) ||
    participants < 1 ||
    participants > MAX_PARTICIPANTS_PER_BOOKING
  ) {
    throw new PricingError(
      'INVALID_PARTICIPANTS',
      `Số người phải là số nguyên từ 1 đến ${MAX_PARTICIPANTS_PER_BOOKING}`,
    )
  }
  if (!Number.isSafeInteger(discountAmount) || discountAmount < 0) {
    throw new PricingError('INVALID_PRICE', 'Mức giảm không hợp lệ')
  }
  const subtotal = unitPrice * participants
  const discount = Math.min(subtotal, discountAmount, MAX_BOTTLE_DISCOUNT_PER_BOOKING)
  return {
    unitPrice,
    participants,
    subtotal,
    discountAmount: discount,
    total: subtotal - discount,
    currency: CURRENCY,
  }
}

/**
 * Client-side ESTIMATE helper for the public calculator. Not authoritative.
 * If the customer chooses not to bring bottles, the effective count is 0.
 */
export function estimateQuote(args: {
  unitPrice: number
  participants: number
  declaredBottles: number
  bringsBottles: boolean
  rules?: readonly DiscountRule[]
}): Quote & { isEstimate: true } {
  const bottles = args.bringsBottles ? assertNonNegativeInteger(args.declaredBottles, 'Số chai') : 0
  const discount = getBottleDiscount(bottles, args.rules)
  return {
    ...calculateQuote({
      unitPrice: args.unitPrice,
      participants: args.participants,
      discountAmount: discount,
    }),
    isEstimate: true,
  }
}
