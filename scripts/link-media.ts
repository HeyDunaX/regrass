/**
 * Links imported Media records (by manifestAssetId) to seeded Workshops
 * and the Homepage global in the local dev database.
 *
 *   npx payload run scripts/link-media.ts
 */
import config from '@payload-config'
import { getPayload } from 'payload'

async function main() {
  const payload = await getPayload({ config })

  const findMediaId = async (assetId: string) => {
    const res = await payload.find({
      collection: 'media',
      where: { manifestAssetId: { equals: assetId } },
      limit: 1,
      depth: 0,
    })
    return res.docs[0]?.id ?? null
  }

  const tierMap: Record<string, string> = {
    basic: 'workshop-card-basic',
    flower: 'workshop-card-flower',
    premium: 'workshop-card-premium',
  }

  for (const [tier, assetId] of Object.entries(tierMap)) {
    const mediaId = await findMediaId(assetId)
    if (!mediaId) continue
    const w = await payload.find({
      collection: 'workshops',
      where: { tier: { equals: tier } },
      limit: 1,
      depth: 0,
    })
    if (w.docs[0]) {
      await payload.update({
        collection: 'workshops',
        id: w.docs[0].id,
        data: { featuredImage: mediaId },
        context: { skipAudit: true },
      })
      console.log(`Linked workshop ${tier} -> media #${mediaId}`)
    }
  }

  const heroDesktopId = await findMediaId('home-hero-bottles-bouquet')
  const heroMobileId = await findMediaId('home-hero-bottles-bouquet-m')
  if (heroDesktopId && heroMobileId) {
    await payload.updateGlobal({
      slug: 'homepage',
      data: {
        hero: {
          eyebrow: 'RECYCLE • RECREATE • RECONNECT',
          media: heroDesktopId,
          mobileMedia: heroMobileId,
        },
      },
    })
    console.log(`Linked homepage hero -> media #${heroDesktopId} / #${heroMobileId}`)
  }
  process.exit(0)
}

void main()
