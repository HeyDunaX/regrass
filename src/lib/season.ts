/**
 * Automatic seasonal logo schedule evaluated in Vietnam time (Asia/Ho_Chi_Minh, GMT+7).
 *
 * - Dec 1 – Dec 25 (inclusive): 'christmas' — RE:GLASS wordmark with Santa hat on the top-right.
 * - Dec 26 – end of Feb:        'tet'       — RE:GLASS wordmark with Vietnamese Tet Apricot Blossom
 *                                             & traditional lantern ornament on the top-right.
 * - Mar 1 – Nov 30:             'default'   — Clean RE:GLASS wordmark.
 */

export type SeasonalLogoMode = 'christmas' | 'tet' | 'default'

const VN_MONTH_DAY_FMT = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Ho_Chi_Minh',
  month: 'numeric',
  day: 'numeric',
})

export function getVietnamMonthDay(date: Date = new Date()): { month: number; day: number } {
  const parts = VN_MONTH_DAY_FMT.formatToParts(date)
  const month = Number(parts.find((p) => p.type === 'month')?.value ?? 1)
  const day = Number(parts.find((p) => p.type === 'day')?.value ?? 1)
  return { month, day }
}

export function getSeasonalLogoMode(date: Date = new Date()): SeasonalLogoMode {
  const { month, day } = getVietnamMonthDay(date)
  if (month === 12 && day >= 1 && day <= 25) return 'christmas'
  if ((month === 12 && day >= 26) || month === 1 || month === 2) return 'tet'
  return 'default'
}

export function parseSeasonalLogoPreview(raw: string | null | undefined): SeasonalLogoMode | null {
  if (!raw) return null
  const normalized = raw.trim().toLowerCase()
  if (normalized === 'christmas' || normalized === 'noel' || normalized === 'xmas') {
    return 'christmas'
  }
  if (normalized === 'tet' || normalized === 'lunar' || normalized === 'vn-tet') {
    return 'tet'
  }
  if (normalized === 'default' || normalized === 'none') {
    return 'default'
  }
  return null
}
