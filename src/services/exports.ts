import type { PayloadRequest, Where } from 'payload'

import { isManager } from '@/access/roles'
import { writeAuditLog } from '@/hooks/audit'
import { toCsv } from '@/lib/csv'
import { vi, type BookingStatus, type PaymentStatus } from '@/lib/status'

import { ServiceError } from './errors'

export const MAX_EXPORT_ROWS = 10_000

const fmtDate = (iso?: string | null) =>
  iso
    ? new Intl.DateTimeFormat('vi-VN', {
        timeZone: 'Asia/Ho_Chi_Minh',
        dateStyle: 'short',
        timeStyle: 'short',
      }).format(new Date(iso))
    : ''

/**
 * Authorized CSV export of bookings. Applies the caller's access control
 * (overrideAccess: false) plus the optional filter `where` from the admin
 * list view. Managers/Super Admins only. Every export is audit-logged.
 */
export async function exportBookingsCsv(req: PayloadRequest, where?: Where) {
  if (!req.user) throw new ServiceError('UNAUTHORIZED', 'Cần đăng nhập')
  if (!isManager(req.user)) throw new ServiceError('FORBIDDEN', 'Không có quyền xuất dữ liệu')

  const showVoucherCode = isManager(req.user)
  const headers = [
    'Mã đăng ký',
    'Tên khách',
    'Số điện thoại',
    'Gói workshop',
    'Ngày workshop',
    'Số người',
    'Số chai hợp lệ',
    ...(showVoucherCode ? ['Mã voucher'] : []),
    'Tạm tính (VND)',
    'Giảm giá (VND)',
    'Thành tiền (VND)',
    'Trạng thái',
    'Thanh toán',
    'Ngày đăng ký',
  ]

  const rows: unknown[][] = []
  let page = 1
  for (;;) {
    const res = await req.payload.find({
      collection: 'bookings',
      where,
      sort: '-createdAt',
      depth: 1,
      limit: 500,
      page,
      overrideAccess: false,
      user: req.user,
      req,
    })
    for (const b of res.docs) {
      const customer = typeof b.customer === 'object' ? b.customer : null
      const workshop = typeof b.workshop === 'object' ? b.workshop : null
      const voucher = b.voucher && typeof b.voucher === 'object' ? b.voucher : null
      rows.push([
        b.reference,
        customer?.fullName ?? b.customerName ?? '',
        customer?.phone ?? b.customerPhone ?? '',
        workshop?.name ?? b.workshopTier ?? '',
        fmtDate(b.sessionStartsAt),
        b.participants,
        b.acceptedBottles ?? 0,
        ...(showVoucherCode ? [voucher?.code ?? ''] : []),
        b.subtotal,
        b.discountAmount,
        b.total,
        vi.booking[b.status as BookingStatus] ?? b.status,
        vi.payment[b.paymentStatus as PaymentStatus] ?? b.paymentStatus,
        fmtDate(b.createdAt),
      ])
      if (rows.length >= MAX_EXPORT_ROWS) break
    }
    if (!res.hasNextPage || rows.length >= MAX_EXPORT_ROWS) break
    page++
  }

  await writeAuditLog(req, {
    action: 'export.bookings.csv',
    targetCollection: 'bookings',
    changes: { rowCount: rows.length, filtered: Boolean(where) },
  })

  return { csv: toCsv(headers, rows), rowCount: rows.length }
}
