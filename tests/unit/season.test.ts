import { describe, expect, it } from 'vitest'

import { getSeasonalLogoMode, getVietnamMonthDay, parseSeasonalLogoPreview } from '@/lib/season'

describe('seasonal logo schedule (Asia/Ho_Chi_Minh, GMT+7)', () => {
  it('shows Christmas Santa hat from Dec 1 through Dec 25 (inclusive)', () => {
    // Dec 1, 2026 00:00 GMT+7
    expect(getSeasonalLogoMode(new Date('2026-11-30T17:00:00.000Z'))).toBe('christmas')
    // Dec 3, 2026 morning VN
    expect(getSeasonalLogoMode(new Date('2026-12-03T00:30:00.000Z'))).toBe('christmas')
    // Dec 25, 2026 23:59:59 GMT+7 (16:59:59 UTC)
    expect(getSeasonalLogoMode(new Date('2026-12-25T16:59:59.000Z'))).toBe('christmas')
  })

  it('automatically switches to Vietnamese Tet logo immediately after Dec 25 (00:00 Dec 26 VN)', () => {
    // Dec 26, 2026 00:00:00 GMT+7 = Dec 25, 2026 17:00:00 UTC
    const dec26MidnightVn = new Date('2026-12-25T17:00:00.000Z')
    expect(getVietnamMonthDay(dec26MidnightVn)).toEqual({ month: 12, day: 26 })
    expect(getSeasonalLogoMode(dec26MidnightVn)).toBe('tet')

    // Dec 31, Jan 15, Feb 18 -> still Vietnamese Tet season
    expect(getSeasonalLogoMode(new Date('2026-12-31T10:00:00.000Z'))).toBe('tet')
    expect(getSeasonalLogoMode(new Date('2027-01-20T05:00:00.000Z'))).toBe('tet')
    expect(getSeasonalLogoMode(new Date('2027-02-18T05:00:00.000Z'))).toBe('tet')
  })

  it('returns default clean logo outside festive months (March – November)', () => {
    // Mar 1, 2027 00:00 GMT+7
    expect(getSeasonalLogoMode(new Date('2027-02-28T17:00:00.000Z'))).toBe('default')
    expect(getSeasonalLogoMode(new Date('2026-06-15T05:00:00.000Z'))).toBe('default')
    // Nov 30, 2026 23:59 GMT+7
    expect(getSeasonalLogoMode(new Date('2026-11-30T16:59:59.000Z'))).toBe('default')
  })

  it('parses optional preview query overrides safely', () => {
    expect(parseSeasonalLogoPreview('noel')).toBe('christmas')
    expect(parseSeasonalLogoPreview('christmas')).toBe('christmas')
    expect(parseSeasonalLogoPreview('tet')).toBe('tet')
    expect(parseSeasonalLogoPreview('default')).toBe('default')
    expect(parseSeasonalLogoPreview('invalid')).toBeNull()
    expect(parseSeasonalLogoPreview(null)).toBeNull()
  })
})
