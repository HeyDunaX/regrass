import { revalidateTag, unstable_cache } from 'next/cache'

/** Granular cache tags for public CMS data (revalidated on-demand via Payload hooks). */
export const CMS_CACHE_TAGS = {
  layout: 'cms-layout',
  workshops: 'cms-workshops',
  discountRules: 'cms-discount-rules',
  products: 'cms-products',
  homepage: 'cms-homepage',
  pages: 'cms-pages',
} as const

/**
 * Triggers Next.js stale-while-revalidate tag invalidation safely.
 * No-ops outside Next.js runtime (CLI seed, migrations, Vitest).
 */
export function safeRevalidateTag(...tags: string[]): void {
  if (process.env.VITEST || process.env.NODE_ENV === 'test') return
  for (const tag of tags) {
    try {
      revalidateTag(tag, 'max')
    } catch {
      // Safe outside Next.js request/runtime context
    }
  }
}

/**
 * Cross-request Next.js Data Cache wrapper with safe fallback outside Next runtime.
 * Bypassed during Vitest runs so integration tests always observe fresh writes.
 */
export async function cachedQuery<T>(
  fn: () => Promise<T>,
  keyParts: string[],
  options: { tags: string[]; revalidate: number },
): Promise<T> {
  if (process.env.VITEST || process.env.NODE_ENV === 'test') {
    return fn()
  }
  try {
    return await unstable_cache(fn, keyParts, options)()
  } catch {
    return fn()
  }
}
