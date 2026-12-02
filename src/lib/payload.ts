import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

/** Server-only Payload Local API accessor (never import from Client Components). */
export const getPayloadClient = cache(async () => getPayload({ config }))

export type NavLink = { label: string; href: string }

export const FALLBACK_NAV: NavLink[] = [
  { label: 'Trang chủ', href: '/' },
  { label: 'Giới thiệu', href: '/gioi-thieu' },
  { label: 'Workshop', href: '/workshop' },
  { label: 'Đổi chai nhận ưu đãi', href: '/doi-chai' },
  { label: 'Sản phẩm', href: '/san-pham' },
  { label: 'Liên hệ', href: '/lien-he' },
]

/** Header/footer/settings for the public layout. Public read access; resilient to a missing DB. */
export const getLayoutData = cache(async () => {
  try {
    const payload = await getPayloadClient()
    const [header, footer, settings] = await Promise.all([
      payload.findGlobal({ slug: 'header', depth: 0, overrideAccess: false }),
      payload.findGlobal({ slug: 'footer', depth: 0, overrideAccess: false }),
      payload.findGlobal({ slug: 'site-settings', depth: 1, overrideAccess: false }),
    ])
    const nav = (header.navItems ?? []).map((n) => ({ label: n.label, href: n.href }))
    return {
      nav: nav.length ? nav : FALLBACK_NAV,
      cta:
        header.cta?.label && header.cta?.href
          ? { label: header.cta.label, href: header.cta.href }
          : { label: 'Đăng ký workshop', href: '/dang-ky' },
      footer,
      settings,
    }
  } catch {
    return {
      nav: FALLBACK_NAV,
      cta: { label: 'Đăng ký workshop', href: '/dang-ky' },
      footer: null,
      settings: null,
    }
  }
})
