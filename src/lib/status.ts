/**
 * Status enums and allowed state transitions. Enforced server-side by
 * collection hooks and services. Documented in docs/BUSINESS_RULES.md.
 */

export const BOOKING_STATUSES = [
  'pending',
  'confirmed',
  'completed',
  'cancelled',
  'no-show',
] as const
export type BookingStatus = (typeof BOOKING_STATUSES)[number]

export const BOOKING_TRANSITIONS: Record<BookingStatus, readonly BookingStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['completed', 'cancelled', 'no-show'],
  completed: [],
  cancelled: [],
  'no-show': [],
}

export const PAYMENT_STATUSES = ['unpaid', 'paid', 'refund-pending', 'refunded'] as const
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number]

export const PAYMENT_TRANSITIONS: Record<PaymentStatus, readonly PaymentStatus[]> = {
  unpaid: ['paid'],
  paid: ['refund-pending', 'refunded'],
  'refund-pending': ['refunded', 'paid'],
  refunded: [],
}

export const SESSION_STATUSES = ['draft', 'open', 'closed', 'cancelled', 'completed'] as const
export type SessionStatus = (typeof SESSION_STATUSES)[number]

export const EXCHANGE_STATUSES = [
  'requested',
  'verified',
  'rejected',
  'voucher-issued',
  'cancelled',
] as const
export type ExchangeStatus = (typeof EXCHANGE_STATUSES)[number]

export const EXCHANGE_TRANSITIONS: Record<ExchangeStatus, readonly ExchangeStatus[]> = {
  requested: ['verified', 'rejected', 'cancelled'],
  verified: ['voucher-issued', 'cancelled'],
  rejected: [],
  'voucher-issued': [],
  cancelled: [],
}

export const EXCHANGE_METHODS = ['exchange-for-discount', 'bring-own-bottle'] as const
export type ExchangeMethod = (typeof EXCHANGE_METHODS)[number]

export const VOUCHER_STATUSES = ['active', 'redeemed', 'expired', 'void'] as const
export type VoucherStatus = (typeof VOUCHER_STATUSES)[number]

export const ORDER_STATUSES = ['pending', 'confirmed', 'fulfilled', 'cancelled'] as const

export function canTransition<S extends string>(
  table: Record<S, readonly S[]>,
  from: S | null | undefined,
  to: S,
): boolean {
  if (!from || from === to) return true
  return table[from]?.includes(to) ?? false
}

export const vi = {
  booking: {
    pending: 'Chờ xác nhận',
    confirmed: 'Đã xác nhận',
    completed: 'Đã hoàn thành',
    cancelled: 'Đã hủy',
    'no-show': 'Vắng mặt',
  } satisfies Record<BookingStatus, string>,
  payment: {
    unpaid: 'Chưa thanh toán',
    paid: 'Đã thanh toán',
    'refund-pending': 'Chờ hoàn tiền',
    refunded: 'Đã hoàn tiền',
  } satisfies Record<PaymentStatus, string>,
  session: {
    draft: 'Nháp',
    open: 'Mở đăng ký',
    closed: 'Đóng đăng ký',
    cancelled: 'Đã hủy',
    completed: 'Đã diễn ra',
  } satisfies Record<SessionStatus, string>,
  exchange: {
    requested: 'Chờ kiểm tra',
    verified: 'Đã xác minh',
    rejected: 'Từ chối',
    'voucher-issued': 'Đã cấp voucher',
    cancelled: 'Đã hủy',
  } satisfies Record<ExchangeStatus, string>,
  exchangeMethod: {
    'exchange-for-discount': 'Đổi chai lấy ưu đãi (dùng chai của RE:GLASS)',
    'bring-own-bottle': 'Mang chai của bạn để sáng tạo',
  } satisfies Record<ExchangeMethod, string>,
  voucher: {
    active: 'Còn hiệu lực',
    redeemed: 'Đã sử dụng',
    expired: 'Hết hạn',
    void: 'Đã vô hiệu',
  } satisfies Record<VoucherStatus, string>,
}

export const toOptions = <T extends string>(labels: Record<T, string>) =>
  (Object.keys(labels) as T[]).map((value) => ({ label: labels[value], value }))
