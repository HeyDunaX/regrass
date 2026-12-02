const vnd = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 })

/** Formats an integer VND amount as `119.000đ` (house style from the design system). */
export function formatVND(amount: number): string {
  if (!Number.isFinite(amount)) return '—'
  return `${vnd.format(Math.round(amount))}đ`
}
