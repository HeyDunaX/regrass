import { describe, expect, it } from 'vitest'

import {
  calculateQuote,
  DEFAULT_DISCOUNT_RULES,
  DEFAULT_WORKSHOP_PRICES,
  estimateQuote,
  getBottleDiscount,
  MAX_BOTTLE_DISCOUNT_PER_BOOKING,
  PricingError,
} from '@/lib/pricing'
import { formatVND } from '@/lib/money'
import { createBookingSchema } from '@/validators'

describe('getBottleDiscount — all six discount levels', () => {
  it.each([
    [0, 0],
    [1, 5_000],
    [2, 10_000],
    [3, 15_000],
    [4, 20_000],
    [5, 25_000],
  ])('%i accepted bottles → %i VND', (bottles, expected) => {
    expect(getBottleDiscount(bottles)).toBe(expected)
  })

  it('zero bottles gives no discount', () => {
    expect(getBottleDiscount(0)).toBe(0)
  })

  it.each([6, 10, 50, 1000])('5 or more (%i) bottles → flat 25.000đ, not per bottle', (n) => {
    expect(getBottleDiscount(n)).toBe(25_000)
  })

  it.each([-1, -5, 1.5, Number.NaN, Number.POSITIVE_INFINITY, 1001])(
    'rejects invalid quantity %s',
    (n) => {
      expect(() => getBottleDiscount(n)).toThrow(PricingError)
    },
  )

  it('rejects non-number input', () => {
    expect(() => getBottleDiscount('3' as unknown as number)).toThrow(PricingError)
  })

  it('enforces the maximum discount even if a CMS rule is misconfigured', () => {
    const rules = [
      ...DEFAULT_DISCOUNT_RULES.slice(0, 5),
      { minBottles: 5, maxBottles: null, discountAmount: 999_000 },
    ]
    expect(getBottleDiscount(7, rules)).toBe(MAX_BOTTLE_DISCOUNT_PER_BOOKING)
  })

  it('fails loudly when no rule matches (gap in table)', () => {
    expect(() =>
      getBottleDiscount(3, [{ minBottles: 0, maxBottles: 1, discountAmount: 0 }]),
    ).toThrow(/Không có mức/)
  })

  it('rejects an invalid rule table', () => {
    expect(() => getBottleDiscount(1, [])).toThrow(PricingError)
    expect(() =>
      getBottleDiscount(1, [{ minBottles: 2, maxBottles: 1, discountAmount: 0 }]),
    ).toThrow(PricingError)
  })
})

describe('calculateQuote — acceptance table from REGLASS_Doi_Chai_Uu_Dai.md §8', () => {
  const { basic, flower, premium } = DEFAULT_WORKSHOP_PRICES
  it.each([
    ['Flower, 1 người, 0 chai', flower, 1, 0, 119_000],
    ['Flower, 1 người, 1 chai', flower, 1, 1, 114_000],
    ['Flower, 1 người, 3 chai', flower, 1, 3, 104_000],
    ['Flower, 1 người, 4 chai', flower, 1, 4, 99_000],
    ['Flower, 1 người, 5 chai', flower, 1, 5, 94_000],
    ['Flower, 1 người, 10 chai', flower, 1, 10, 94_000],
    ['Basic, 1 người, 5 chai', basic, 1, 5, 54_000],
    ['Premium, 1 người, 5 chai', premium, 1, 5, 134_000],
    ['Flower, 2 người, 3 chai (giảm một lần / đơn)', flower, 2, 3, 223_000],
  ])('%s → %i', (_label, unitPrice, participants, bottles, total) => {
    const q = calculateQuote({
      unitPrice,
      participants,
      discountAmount: getBottleDiscount(bottles),
    })
    expect(q.total).toBe(total)
    expect(q.currency).toBe('VND')
  })

  it('discount never makes the total negative', () => {
    const q = calculateQuote({ unitPrice: 10_000, participants: 1, discountAmount: 25_000 })
    expect(q.total).toBe(0)
    expect(q.discountAmount).toBe(10_000)
  })

  it('caps any externally supplied discount at the policy maximum', () => {
    const q = calculateQuote({ unitPrice: 159_000, participants: 3, discountAmount: 100_000 })
    expect(q.discountAmount).toBe(25_000)
  })

  it.each([0, -1, 1.5, 21])('rejects invalid participants %s', (p) => {
    expect(() => calculateQuote({ unitPrice: 119_000, participants: p })).toThrow(PricingError)
  })

  it('rejects negative or fractional prices', () => {
    expect(() => calculateQuote({ unitPrice: -1, participants: 1 })).toThrow(PricingError)
    expect(() => calculateQuote({ unitPrice: 1.5, participants: 1 })).toThrow(PricingError)
  })
})

describe('estimateQuote (frontend estimate only)', () => {
  it('choosing not to bring bottles resets the discount to 0', () => {
    const q = estimateQuote({
      unitPrice: 119_000,
      participants: 1,
      declaredBottles: 5,
      bringsBottles: false,
    })
    expect(q.discountAmount).toBe(0)
    expect(q.total).toBe(119_000)
    expect(q.isEstimate).toBe(true)
  })
  it('rejects negative declared bottles', () => {
    expect(() =>
      estimateQuote({
        unitPrice: 119_000,
        participants: 1,
        declaredBottles: -2,
        bringsBottles: true,
      }),
    ).toThrow()
  })
})

describe('client price manipulation', () => {
  it('the public booking schema rejects any price/total/discount field', () => {
    const base = {
      sessionId: 1,
      participants: 1,
      customer: { fullName: 'Nguyễn A', phone: '0912345678' },
      idempotencyKey: '7b0e6a52-7b8f-4a39-9a77-0a1f6c1d2e3f',
    }
    expect(createBookingSchema.safeParse(base).success).toBe(true)
    for (const extra of [
      { total: 1 },
      { unitPrice: 1 },
      { discountAmount: 25_000 },
      { acceptedBottles: 5 },
    ]) {
      expect(createBookingSchema.safeParse({ ...base, ...extra }).success).toBe(false)
    }
  })
})

describe('formatVND', () => {
  it('uses the house style 119.000đ', () => {
    expect(formatVND(119_000)).toBe('119.000đ')
    expect(formatVND(0)).toBe('0đ')
  })
})
