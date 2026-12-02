import type { Payload, PayloadRequest } from 'payload'

import { isOperations } from '@/access/roles'
import { writeAuditLog } from '@/hooks/audit'
import { getBottleDiscount, type DiscountRule } from '@/lib/pricing'
import { newVoucherCode } from '@/lib/references'

import { ServiceError } from './errors'
import { execute, nowIso, TABLES } from './sql'

export type VoucherCheck =
  | { valid: true; discountAmount: number; expiresAt: string | null }
  | { valid: false; reason: 'not_found' | 'used' | 'expired' | 'void' }

export function normalizeVoucherCode(input: string): string {
  return input.trim().toUpperCase().replace(/\s+/g, '')
}

/**
 * Loads the active discount table: rules with isActive && effectiveFrom <= now,
 * restricted to the highest active version. Falls back to nothing (throws) if
 * the CMS has no rules — misconfiguration must be visible, not silently patched.
 */
export async function getActiveDiscountRules(
  payload: Payload,
): Promise<{ rules: DiscountRule[]; version: number }> {
  const res = await payload.find({
    collection: 'discount-rules',
    where: {
      and: [{ isActive: { equals: true } }, { effectiveFrom: { less_than_equal: nowIso() } }],
    },
    sort: '-version',
    limit: 200,
    depth: 0,
    overrideAccess: true, // system read of configuration
  })
  if (res.docs.length === 0) {
    throw new ServiceError('INTERNAL', 'Chưa cấu hình bảng ưu đãi đổi chai')
  }
  const version = res.docs[0]!.version
  const rules = res.docs
    .filter((d) => d.version === version)
    .map((d) => ({
      minBottles: d.minBottles,
      maxBottles: d.maxBottles ?? null,
      discountAmount: d.discountAmount,
      version: d.version,
    }))
  return { rules, version }
}

/** Read-only check used by the public "Áp dụng" button. Final enforcement happens in claimVoucher. */
export async function checkVoucher(
  payload: Payload,
  rawCode: string,
  opts: { customerId?: number | null } = {},
): Promise<VoucherCheck> {
  const code = normalizeVoucherCode(rawCode)
  if (!/^RG-[A-Z0-9]{5}-[A-Z0-9]{5}$/.test(code)) return { valid: false, reason: 'not_found' }
  const res = await execute(
    payload,
    `SELECT status, usage_limit, redemption_count, expires_at, discount_amount, customer_id
       FROM ${TABLES.vouchers} WHERE code = ? LIMIT 1`,
    [code],
  )
  const v = res.rows[0]
  if (!v) return { valid: false, reason: 'not_found' }
  // A voucher bound to a customer looks "not found" to anyone else (no enumeration).
  if (
    v.customer_id != null &&
    opts.customerId !== undefined &&
    Number(v.customer_id) !== opts.customerId
  ) {
    return { valid: false, reason: 'not_found' }
  }
  if (v.status === 'void') return { valid: false, reason: 'void' }
  if (v.expires_at && String(v.expires_at) <= nowIso()) return { valid: false, reason: 'expired' }
  if (v.status !== 'active' || Number(v.redemption_count) >= Number(v.usage_limit)) {
    return { valid: false, reason: 'used' }
  }
  return {
    valid: true,
    discountAmount: Number(v.discount_amount),
    expiresAt: v.expires_at ? String(v.expires_at) : null,
  }
}

/**
 * ATOMIC voucher claim. Exactly one concurrent caller can consume the last use.
 * Returns the claimed voucher id + snapshot amount, or throws a ServiceError.
 */
export async function claimVoucher(
  payload: Payload,
  rawCode: string,
  customerId: number,
): Promise<{
  id: number
  discountAmount: number
  bottleExchangeId: number | null
  acceptedBottles: number
}> {
  const code = normalizeVoucherCode(rawCode)
  const now = nowIso()
  const res = await execute(
    payload,
    `UPDATE ${TABLES.vouchers}
        SET redemption_count = redemption_count + 1,
            status = CASE WHEN redemption_count + 1 >= usage_limit THEN 'redeemed' ELSE status END,
            updated_at = ?
      WHERE code = ?
        AND status = 'active'
        AND redemption_count < usage_limit
        AND (expires_at IS NULL OR expires_at > ?)
        AND (customer_id IS NULL OR customer_id = ?)
      RETURNING id, discount_amount, bottle_exchange_id, accepted_bottles`,
    [now, code, now, customerId],
  )
  const row = res.rows[0]
  if (row) {
    return {
      id: Number(row.id),
      discountAmount: Number(row.discount_amount),
      bottleExchangeId: row.bottle_exchange_id == null ? null : Number(row.bottle_exchange_id),
      acceptedBottles: Number(row.accepted_bottles ?? 0),
    }
  }
  const check = await checkVoucher(payload, code, { customerId })
  if (!check.valid && check.reason === 'expired') {
    throw new ServiceError('VOUCHER_EXPIRED', 'Mã ưu đãi đã hết hạn')
  }
  if (!check.valid && check.reason === 'used') {
    throw new ServiceError('VOUCHER_USED', 'Mã ưu đãi đã được sử dụng')
  }
  throw new ServiceError('VOUCHER_INVALID', 'Mã ưu đãi không hợp lệ')
}

/** Compensation: give back a use that was claimed but whose booking failed. */
export async function unclaimVoucher(payload: Payload, voucherId: number): Promise<void> {
  await execute(
    payload,
    `UPDATE ${TABLES.vouchers}
        SET redemption_count = MAX(redemption_count - 1, 0),
            status = CASE WHEN status = 'redeemed' THEN 'active' ELSE status END,
            updated_at = ?
      WHERE id = ?`,
    [nowIso(), voucherId],
  )
}

/**
 * Issues a voucher for a STAFF-VERIFIED bottle exchange. The discount is
 * computed from the verified accepted quantity and the active rule table.
 * Exactly-once: a conditional status flip prevents double issuance.
 */
export async function issueVoucherForExchange(
  req: PayloadRequest,
  exchangeId: number,
  opts: { expiresAt?: string | null } = {},
) {
  const { payload, user } = req
  if (!user) throw new ServiceError('UNAUTHORIZED', 'Cần đăng nhập')
  if (!isOperations(user)) throw new ServiceError('FORBIDDEN', 'Không có quyền cấp voucher')

  const claim = await execute(
    payload,
    `UPDATE ${TABLES.exchanges}
        SET status = 'voucher-issued', updated_at = ?
      WHERE id = ? AND status = 'verified' AND accepted_quantity > 0 AND verified_at IS NOT NULL
      RETURNING id, customer_id, accepted_quantity`,
    [nowIso(), exchangeId],
  )
  const row = claim.rows[0]
  if (!row) {
    const cur = await execute(payload, `SELECT status FROM ${TABLES.exchanges} WHERE id = ?`, [
      exchangeId,
    ])
    const status = cur.rows[0]?.status
    if (!status) throw new ServiceError('NOT_FOUND', 'Không tìm thấy phiếu đổi chai')
    if (status === 'voucher-issued')
      throw new ServiceError('EXCHANGE_ALREADY_ISSUED', 'Phiếu này đã được cấp voucher')
    throw new ServiceError(
      'EXCHANGE_NOT_VERIFIED',
      'Phiếu chưa được nhân viên xác minh số chai hợp lệ',
    )
  }

  const accepted = Number(row.accepted_quantity)
  const customerId = row.customer_id == null ? null : Number(row.customer_id)

  try {
    const { rules, version } = await getActiveDiscountRules(payload)
    const discountAmount = getBottleDiscount(accepted, rules)
    if (discountAmount <= 0)
      throw new ServiceError('NO_DISCOUNT', 'Số chai hợp lệ không đủ để nhận ưu đãi')

    let voucher
    for (let attempt = 0; attempt < 3 && !voucher; attempt++) {
      try {
        voucher = await payload.create({
          collection: 'vouchers',
          data: {
            code: newVoucherCode(),
            customer: customerId ?? undefined,
            bottleExchange: exchangeId,
            discountAmount,
            acceptedBottles: accepted,
            ruleVersion: version,
            status: 'active',
            issuedAt: nowIso(),
            issuedBy: Number(user.id),
            expiresAt: opts.expiresAt ?? undefined,
            usageLimit: 1,
            redemptionCount: 0,
          },
          overrideAccess: true, // trusted service write after explicit authorization above
          context: { fromService: true },
          req,
        })
      } catch (err) {
        if (attempt === 2) throw err // code collision is astronomically unlikely; retry anyway
      }
    }

    await payload.update({
      collection: 'bottle-exchanges',
      id: exchangeId,
      data: { voucher: voucher!.id },
      overrideAccess: true,
      context: { fromService: true, skipAudit: true },
      req,
    })
    await writeAuditLog(req, {
      action: 'voucher.issue',
      targetCollection: 'vouchers',
      targetId: voucher!.id,
      changes: { exchangeId, acceptedBottles: accepted, discountAmount, ruleVersion: version },
    })
    return voucher!
  } catch (err) {
    // Compensation: allow a retry after fixing the cause.
    await execute(
      payload,
      `UPDATE ${TABLES.exchanges} SET status = 'verified' WHERE id = ? AND status = 'voucher-issued' AND voucher_id IS NULL`,
      [exchangeId],
    )
    throw err
  }
}
