import type { PayloadRequest } from 'payload'

import { isOperations } from '@/access/roles'
import type { z } from 'zod'
import type { verifyExchangeSchema } from '@/validators'

import { ServiceError } from './errors'

/**
 * Staff verification of a bottle exchange. Runs as the signed-in user with
 * access control enforced; the collection hook records verifiedBy/verifiedAt
 * and freezes quantities afterwards.
 */
export async function verifyExchange(
  req: PayloadRequest,
  exchangeId: number,
  input: z.infer<typeof verifyExchangeSchema>,
) {
  if (!req.user) throw new ServiceError('UNAUTHORIZED', 'Cần đăng nhập')
  if (!isOperations(req.user)) throw new ServiceError('FORBIDDEN', 'Không có quyền xác minh')
  try {
    return await req.payload.update({
      collection: 'bottle-exchanges',
      id: exchangeId,
      data: {
        acceptedQuantity: input.acceptedQuantity,
        rejectedQuantity: input.rejectedQuantity,
        rejectionReason: input.rejectionReason,
        inspectionNote: input.inspectionNote,
        status: input.acceptedQuantity > 0 ? 'verified' : 'rejected',
      },
      overrideAccess: false,
      user: req.user,
      req,
    })
  } catch (err) {
    const e = err as { status?: number; name?: string }
    if (e.name === 'ValidationError')
      throw new ServiceError('INVALID_TRANSITION', 'Phiếu này không thể xác minh lại')
    if (e.status === 404) throw new ServiceError('NOT_FOUND', 'Không tìm thấy phiếu đổi chai')
    throw err
  }
}
