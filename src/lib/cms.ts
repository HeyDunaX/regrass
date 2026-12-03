import 'server-only'

import { cache } from 'react'

import { cachedQuery, CMS_CACHE_TAGS } from '@/lib/cache'
import { getPayloadClient } from '@/lib/payload'
import { DEFAULT_DISCOUNT_RULES, type DiscountRule } from '@/lib/pricing'
import type { Homepage, Page, Product, Workshop } from '@/payload-types'
import {
  listAllUpcomingSessions,
  listUpcomingSessions,
  type SessionAvailability,
} from '@/services/sessions'

/** Public active workshops sorted by `sortOrder` (cross-request cached). */
export const getActiveWorkshops = cache(async (): Promise<Workshop[]> =>
  cachedQuery(
    async () => {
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
    },
    ['cms', 'active-workshops'],
    { tags: [CMS_CACHE_TAGS.workshops], revalidate: 300 },
  ),
)

/** Single active workshop by slug (derives from cached active workshops to avoid extra DB queries). */
export const getWorkshopBySlug = cache(async (slug: string): Promise<Workshop | null> => {
  const workshops = await getActiveWorkshops()
  return workshops.find((w) => w.slug === slug) ?? null
})

/** Upcoming open/closed sessions for a given workshop ID (always fresh for live seat counts). */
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

/**
 * Fetches all upcoming sessions across every workshop in ONE query (always fresh for live seats).
 * Can be called in parallel with `getActiveWorkshops()` to eliminate DB waterfalls.
 */
export const getAllUpcomingSessionsMap = cache(
  async (): Promise<Record<number, SessionAvailability[]>> => {
    try {
      const payload = await getPayloadClient()
      return await listAllUpcomingSessions(payload)
    } catch {
      return {}
    }
  },
)

/** Map of workshopId → upcoming sessions (backed by a single query instead of N+1). */
export const getSessionsMap = cache(
  async (workshopIds: number[]): Promise<Record<number, SessionAvailability[]>> => {
    const all = await getAllUpcomingSessionsMap()
    return Object.fromEntries(workshopIds.map((id) => [id, all[id] ?? []]))
  },
)

/** Active discount rules (reads latest active version from CMS; cross-request cached). */
export const getPublicDiscountRules = cache(async (): Promise<readonly DiscountRule[]> =>
  cachedQuery(
    async () => {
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
    },
    ['cms', 'discount-rules'],
    { tags: [CMS_CACHE_TAGS.discountRules], revalidate: 300 },
  ),
)

/** Active handmade products from CMS (cross-request cached). */
export const getActiveProducts = cache(async (category?: string): Promise<Product[]> =>
  cachedQuery(
    async () => {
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
    },
    ['cms', 'active-products', category ?? 'all'],
    { tags: [CMS_CACHE_TAGS.products], revalidate: 300 },
  ),
)

/** Single active product by slug (reuses cached active products list). */
export const getProductBySlug = cache(async (slug: string): Promise<Product | null> => {
  const products = await getActiveProducts()
  return products.find((p) => p.slug === slug) ?? null
})

/** Homepage global (hero overrides, story items, featured relationships; cross-request cached). */
export const getHomepageGlobal = cache(async (): Promise<Homepage | null> =>
  cachedQuery(
    async () => {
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
    },
    ['cms', 'homepage'],
    { tags: [CMS_CACHE_TAGS.homepage], revalidate: 300 },
  ),
)

/** Published CMS page by slug (used by `/gioi-thieu` or future editorial pages; cross-request cached). */
export const getPublishedPageBySlug = cache(async (slug: string): Promise<Page | null> =>
  cachedQuery(
    async () => {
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
    },
    ['cms', 'page-slug', slug],
    { tags: [CMS_CACHE_TAGS.pages], revalidate: 300 },
  ),
)
