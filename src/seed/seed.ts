import type { Payload } from 'payload'

import {
  seedDiscountRules,
  seedHeaderNav,
  seedProducts,
  seedVerifiedContact,
  seedWorkshops,
} from './data'

/**
 * Idempotent seed. Safe to run repeatedly: upserts by natural keys
 * (workshop tier, discount rule version+min). Never deletes data.
 * Refuses to run against a remote database unless SEED_ALLOW_REMOTE=true.
 */
export async function seed(payload: Payload, log: (msg: string) => void = console.log) {
  const url = process.env.DATABASE_URL || process.env.TURSO_DATABASE_URL || ''
  if (!url.startsWith('file:') && process.env.SEED_ALLOW_REMOTE !== 'true') {
    throw new Error(
      'Refusing to seed a remote database. Set SEED_ALLOW_REMOTE=true to override deliberately.',
    )
  }

  for (const w of seedWorkshops) {
    const existing = await payload.find({
      collection: 'workshops',
      where: { tier: { equals: w.tier } },
      limit: 1,
      depth: 0,
    })
    const data = {
      ...w,
      isActive: true,
      includedMaterials: w.includedMaterials.map((item) => ({ item })),
    }
    if (existing.docs[0]) {
      log(`workshop ${w.tier}: exists (id ${existing.docs[0].id}) — left unchanged`)
    } else {
      const doc = await payload.create({
        collection: 'workshops',
        data,
        context: { skipAudit: true },
      })
      log(`workshop ${w.tier}: created (id ${doc.id})`)
    }
  }

  for (const r of seedDiscountRules) {
    const existing = await payload.find({
      collection: 'discount-rules',
      where: {
        and: [{ version: { equals: r.version } }, { minBottles: { equals: r.minBottles } }],
      },
      limit: 1,
      depth: 0,
    })
    if (existing.docs[0]) {
      log(`discount rule v${r.version} min=${r.minBottles}: exists`)
    } else {
      await payload.create({ collection: 'discount-rules', data: r, context: { skipAudit: true } })
      log(`discount rule v${r.version} min=${r.minBottles}: created`)
    }
  }

  for (const p of seedProducts) {
    const existing = await payload.find({
      collection: 'products',
      where: { slug: { equals: p.slug } },
      limit: 1,
      depth: 0,
    })
    if (existing.docs[0]) {
      log(`product ${p.slug}: exists (id ${existing.docs[0].id}) — left unchanged`)
    } else {
      const doc = await payload.create({
        collection: 'products',
        data: p,
        context: { skipAudit: true },
      })
      log(`product ${p.slug}: created (id ${doc.id})`)
    }
  }

  const header = await payload.findGlobal({ slug: 'header', depth: 0 })
  if (!header.navItems?.length) {
    await payload.updateGlobal({
      slug: 'header',
      data: { navItems: seedHeaderNav, cta: { label: 'Đăng ký workshop', href: '/dang-ky' } },
    })
    log('header navigation: seeded')
  }

  const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
  const settingsUpdate: {
    social?: { platform: 'facebook' | 'instagram'; label: string; url: string; verified: boolean }[]
    contact?: typeof seedVerifiedContact
  } = {}
  if (!settings.social?.length) {
    // Illustrative handles from the brief — explicitly NOT verified accounts.
    settingsUpdate.social = [
      {
        platform: 'facebook',
        label: 'RE:GLASS Workshop',
        url: 'https://facebook.com/',
        verified: false,
      },
      {
        platform: 'instagram',
        label: '@reglass.workshop',
        url: 'https://instagram.com/',
        verified: false,
      },
    ]
  }
  if (!settings.contact?.verified) {
    settingsUpdate.contact = seedVerifiedContact
  }
  if (Object.keys(settingsUpdate).length > 0) {
    await payload.updateGlobal({
      slug: 'site-settings',
      data: settingsUpdate,
    })
    log('site settings: updated verified contact info')
  }

  const email = process.env.SEED_ADMIN_EMAIL
  const password = process.env.SEED_ADMIN_PASSWORD
  if (email && password) {
    const existing = await payload.find({
      collection: 'users',
      where: { email: { equals: email } },
      limit: 1,
    })
    if (!existing.docs[0]) {
      await payload.create({
        collection: 'users',
        data: { email, password, name: 'Super Admin', roles: ['super-admin'], status: 'active' },
        context: { skipAudit: true },
      })
      log(`super admin ${email}: created`)
    } else {
      log(`super admin ${email}: exists`)
    }
  } else {
    log('No SEED_ADMIN_EMAIL/SEED_ADMIN_PASSWORD — create the first admin at /admin.')
  }
}
