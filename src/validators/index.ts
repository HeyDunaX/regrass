import { z } from 'zod'

import { MAX_PARTICIPANTS_PER_BOOKING } from '@/lib/pricing'
import { normalizeVietnamesePhone } from '@/lib/references'

const id = z.coerce.number().int().positive()

/** Public booking request. NOTE: no price/total fields — the server computes them. */
export const createBookingSchema = z
  .object({
    sessionId: id,
    participants: z.number().int().min(1).max(MAX_PARTICIPANTS_PER_BOOKING),
    customer: z.object({
      fullName: z.string().trim().min(2, 'Họ tên quá ngắn').max(120),
      phone: z
        .string()
        .trim()
        .transform((v, ctx) => {
          const n = normalizeVietnamesePhone(v)
          if (!n) {
            ctx.addIssue({ code: 'custom', message: 'Số điện thoại không hợp lệ' })
            return z.NEVER
          }
          return n
        }),
      email: z
        .string()
        .trim()
        .email()
        .max(254)
        .optional()
        .or(z.literal('').transform(() => undefined)),
    }),
    voucherCode: z
      .string()
      .trim()
      .max(32)
      .optional()
      .or(z.literal('').transform(() => undefined)),
    customerNote: z.string().trim().max(1000).optional(),
    /** Client-generated UUID so retries of the same submission are safe. */
    idempotencyKey: z.string().uuid(),
    /** Honeypot: must stay empty. */
    website: z.string().max(0).optional(),
  })
  .strict()

export type CreateBookingInput = z.infer<typeof createBookingSchema>

export const validateVoucherSchema = z
  .object({
    code: z.string().trim().min(1).max(32),
    phone: z.string().trim().max(20).optional(),
  })
  .strict()

export const quoteSchema = z
  .object({
    workshopId: id,
    participants: z.number().int().min(1).max(MAX_PARTICIPANTS_PER_BOOKING),
    declaredBottles: z.number().int().min(0).max(1000).default(0),
    bringsBottles: z.boolean().default(false),
  })
  .strict()

export const verifyExchangeSchema = z
  .object({
    acceptedQuantity: z.number().int().min(0).max(1000),
    rejectedQuantity: z.number().int().min(0).max(1000).default(0),
    rejectionReason: z
      .array(z.enum(['damaged', 'dirty', 'hazardous', 'not-glass', 'unsuitable', 'other']))
      .optional(),
    inspectionNote: z.string().trim().max(1000).optional(),
  })
  .strict()

export const issueVoucherSchema = z.object({ expiresAt: z.string().datetime().optional() }).strict()

export const cancelBookingSchema = z
  .object({ reason: z.string().trim().max(300).optional() })
  .strict()

export function formatZodError(error: z.ZodError) {
  return error.issues.map((i) => ({ path: i.path.join('.'), message: i.message }))
}
