import { randomBytes, randomInt } from 'node:crypto'

/** Crockford-like alphabet without ambiguous characters (0/O, 1/I/L). */
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'

function randomToken(length: number): string {
  let out = ''
  for (let i = 0; i < length; i++) out += ALPHABET[randomInt(ALPHABET.length)]
  return out
}

function datePart(d = new Date()): string {
  // Asia/Ho_Chi_Minh calendar date, YYMMDD.
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: '2-digit',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(d)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '00'
  return `${get('year')}${get('month')}${get('day')}`
}

/** Booking reference, e.g. `RGB-261202-7KX4QM`. Not a secret; not guessable for enumeration either. */
export const newBookingReference = () => `RGB-${datePart()}-${randomToken(6)}`
export const newExchangeReference = () => `RGE-${datePart()}-${randomToken(6)}`
export const newOrderReference = () => `RGO-${datePart()}-${randomToken(6)}`
export const newCustomerCode = () => `KH-${randomToken(8)}`

/**
 * Voucher codes are bearer secrets: 10 random chars from a 31-symbol alphabet
 * (~49 bits). Combined with rate limiting this resists brute-force enumeration.
 */
export const newVoucherCode = () => `RG-${randomToken(5)}-${randomToken(5)}`

export const newOpaqueId = (bytes = 16) => randomBytes(bytes).toString('hex')

/** Normalizes Vietnamese phone numbers to a canonical `0xxxxxxxxx` form for de-duplication. */
export function normalizeVietnamesePhone(input: string): string | null {
  const digits = input.replace(/[^\d+]/g, '')
  let d = digits
  if (d.startsWith('+84')) d = '0' + d.slice(3)
  else if (d.startsWith('84') && d.length === 11) d = '0' + d.slice(2)
  if (!/^0\d{9}$/.test(d)) return null
  return d
}
