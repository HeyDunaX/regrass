import { describe, expect, it } from 'vitest'

import { formatSessionDate, formatSessionShortDate, formatSessionTimeRange } from '@/lib/date'
import {
  IMAGE_ASSETS,
  PRODUCT_CATEGORY_FALLBACK_ASSETS,
  resolveMedia,
  WORKSHOP_FALLBACK_ASSETS,
} from '@/lib/media'

describe('date formatters (Asia/Ho_Chi_Minh)', () => {
  it('formats UTC ISO timestamps in Vietnam time (GMT+7)', () => {
    // 2027-01-10T02:00:00Z = 09:00 on 10/01/2027 in Asia/Ho_Chi_Minh
    expect(formatSessionShortDate('2027-01-10T02:00:00.000Z')).toBe('10/01/2027')
    expect(formatSessionTimeRange('2027-01-10T02:00:00.000Z', '2027-01-10T04:00:00.000Z')).toBe(
      '09:00 – 11:00',
    )
    expect(formatSessionDate('2027-01-10T02:00:00.000Z')).toContain('10/01/2027')
  })

  it('degrades gracefully on invalid date strings', () => {
    expect(formatSessionDate('not-a-date')).toBe('Đang cập nhật')
    expect(formatSessionTimeRange('not-a-date')).toBe('Đang cập nhật')
  })
})

describe('media resolver & manifest registry', () => {
  it('contains valid local paths and Vietnamese alt text for all manifest assets', () => {
    for (const [id, asset] of Object.entries(IMAGE_ASSETS)) {
      expect(asset.id).toBe(id)
      expect(asset.src).toMatch(/^\/images\//)
      expect(asset.alt.length).toBeGreaterThanOrEqual(10)
      expect(asset.alt.toLowerCase()).not.toMatch(/^ảnh\s/)
    }
  })

  it('maps every workshop tier and product category to a known asset', () => {
    for (const id of Object.values(WORKSHOP_FALLBACK_ASSETS)) {
      expect(IMAGE_ASSETS[id]).toBeDefined()
    }
    for (const id of Object.values(PRODUCT_CATEGORY_FALLBACK_ASSETS)) {
      expect(IMAGE_ASSETS[id]).toBeDefined()
    }
  })

  it('prefers CMS Media uploads with safe local paths and ignores external URLs', () => {
    const resolvedCms = resolveMedia(
      {
        url: '/api/media/file/custom.webp',
        alt: 'Ảnh từ CMS',
        width: 800,
        height: 1000,
        aiGenerated: false,
      },
      'workshop-card-flower',
    )
    expect(resolvedCms.src).toBe('/api/media/file/custom.webp')
    expect(resolvedCms.alt).toBe('Ảnh từ CMS')
    expect(resolvedCms.isIllustrative).toBe(false)

    // External hotlink URL must be rejected -> falls back to safe local asset
    const blockedHotlink = resolveMedia(
      { url: 'https://evil.example.com/photo.jpg', alt: 'External' },
      'workshop-card-flower',
    )
    expect(blockedHotlink.src).toBe(IMAGE_ASSETS['workshop-card-flower'].src)
  })
})
