export type ServiceErrorCode =
  | 'VALIDATION'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'SESSION_UNAVAILABLE'
  | 'SESSION_FULL'
  | 'VOUCHER_INVALID'
  | 'VOUCHER_USED'
  | 'VOUCHER_EXPIRED'
  | 'EXCHANGE_NOT_VERIFIED'
  | 'EXCHANGE_ALREADY_ISSUED'
  | 'NO_DISCOUNT'
  | 'INVALID_TRANSITION'
  | 'RATE_LIMITED'
  | 'CONFLICT'
  | 'INTERNAL'

const HTTP_STATUS: Record<ServiceErrorCode, number> = {
  VALIDATION: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  SESSION_UNAVAILABLE: 409,
  SESSION_FULL: 409,
  VOUCHER_INVALID: 422,
  VOUCHER_USED: 422,
  VOUCHER_EXPIRED: 422,
  EXCHANGE_NOT_VERIFIED: 409,
  EXCHANGE_ALREADY_ISSUED: 409,
  NO_DISCOUNT: 422,
  INVALID_TRANSITION: 409,
  RATE_LIMITED: 429,
  CONFLICT: 409,
  INTERNAL: 500,
}

/** Expected, user-facing failure. Message is safe to show (Vietnamese). */
export class ServiceError extends Error {
  readonly status: number
  constructor(
    public readonly code: ServiceErrorCode,
    message: string,
    public readonly details?: Record<string, unknown>,
  ) {
    super(message)
    this.name = 'ServiceError'
    this.status = HTTP_STATUS[code]
  }
}
