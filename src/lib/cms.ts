import 'server-only'

import { cache } from 'react'

import { getPayloadClient } from '@/lib/payload'
import { DEFAULT_DISCOUNT_RULES, type DiscountRule } from '@/lib/pricing'
import type { Homepage, Page, Product, Workshop } from '@/payload-types'
import { listUpcomingSessions, type SessionAvailability } from '@/services/sessions'

/** Public active workshops sorted by `sortOrder`. */
export const getActiveWorkshops = cache(async (): Promise<Workshop[]> => {
  try {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'workshops',
      where: { isActive: { equals: true } },
      sort: 'sortOrder',
      depth: 1,
      limit: 20,
      overrideAccess: false,
    })
    return res.docs
  } catch {
    return []
  }
})

/** Single active workshop by slug. */
export const getWorkshopBySlug = cache(async (slug: string): Promise<Workshop | null> => {
  try {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'workshops',
      where: {
        and: [{ slug: { equals: slug } }, { isActive: { equals: true } }],
      },
      depth: 1,
      limit: 1,
      overrideAccess: false,
    })
    return res.docs[0] ?? null
  } catch {
    return null
  }
})

/** Upcoming open/closed sessions for a given workshop ID. */
export const getUpcomingSessionsByWorkshop = cache(
  async (workshopId: number): Promise<SessionAvailability[]> => {
    try {
      const payload = await getPayloadClient()
      return await listUpcomingSessions(payload, workshopId)
    } catch {
      return []
    }
  },
)

/** Map of workshopId → upcoming sessions for fast rendering on listing & booking pages. */
export const getSessionsMap = cache(
  async (workshopIds: number[]): Promise<Record<number, SessionAvailability[]>> => {
    const entries = await Promise.all(
      workshopIds.map(async (id) => [id, await getUpcomingSessionsByWorkshop(id)] as const),
    )
    return Object.fromEntries(entries)
  },
)

/** Active discount rules (reads latest active version from CMS; safe fallback to code defaults). */
export const getPublicDiscountRules = cache(async (): Promise<readonly DiscountRule[]> => {
  try {
    const payload = await getPayloadClient()
    const now = new Date().toISOString()
    const res = await payload.find({
      collection: 'discount-rules',
      where: {
        and: [{ isActive: { equals: true } }, { effectiveFrom: { less_than_equal: now } }],
      },
      sort: '-version',
      limit: 50,
      depth: 0,
      overrideAccess: true, // discount-rules collection restricts REST read to staff; table itself is public business copy
    })
    if (!res.docs.length) return DEFAULT_DISCOUNT_RULES
    const latestVersion = res.docs[0].version
    return res.docs
      .filter((d) => d.version === latestVersion)
      .sort((a, b) => a.minBottles - b.minBottles)
      .map((d) => ({
        minBottles: d.minBottles,
        maxBottles: d.maxBottles ?? null,
        discountAmount: d.discountAmount,
        version: d.version,
      }))
  } catch {
    return DEFAULT_DISCOUNT_RULES
  }
})

/** Active handmade products from CMS. */
export const getActiveProducts = cache(async (category?: string): Promise<Product[]> => {
  try {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'products',
      where: category
        ? { and: [{ isActive: { equals: true } }, { category: { equals: category } }] }
        : { isActive: { equals: true } },
      sort: '-updatedAt',
      depth: 1,
      limit: 50,
      overrideAccess: false,
    })
    return res.docs
  } catch {
    return []
  }
})

/** Single active product by slug. */
export const getProductBySlug = cache(async (slug: string): Promise<Product | null> => {
  try {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'products',
      where: {
        and: [{ slug: { equals: slug } }, { isActive: { equals: true } }],
      },
      depth: 1,
      limit: 1,
      overrideAccess: false,
    })
    return res.docs[0] ?? null
  } catch {
    return null
  }
})

/** Homepage global (hero overrides, story items, featured relationships). */
export const getHomepageGlobal = cache(async (): Promise<Homepage | null> => {
  try {
    const payload = await getPayloadClient()
    return await payload.findGlobal({
      slug: 'homepage',
      depth: 1,
      overrideAccess: false,
    })
  } catch {
    return null
  }
})

/** Published CMS page by slug (used by `/gioi-thieu` or future editorial pages). */
export const getPublishedPageBySlug = cache(async (slug: string): Promise<Page | null> => {
  try {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'pages',
      where: {
        and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }],
      },
      depth: 2,
      limit: 1,
      overrideAccess: false,
    })
    return res.docs[0] ?? null
  } catch {
    return null
  }
})
