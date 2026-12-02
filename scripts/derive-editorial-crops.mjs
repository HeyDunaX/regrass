#!/usr/bin/env node
/**
 * Creates art-directed editorial detail crops from RE:GLASS's own AI-generated
 * master photographs (public/images/_masters/) for supporting manifest slots
 * whose standalone generation hit upstream 429 quota exhaustion.
 *
 * Outputs canonical WebP + AVIF plus responsive width variants into public/images/<id>/.
 */
import fs from 'node:fs'
import path from 'node:path'

import sharp from 'sharp'

const CROPS = [
  {
    id: 'home-story-collect',
    source: 'public/images/_masters/doi-chai-hero.jpg',
    extract: { left: 40, top: 60, width: 680, height: 680 },
    targetW: 800,
    targetH: 800,
  },
  {
    id: 'home-story-decorate',
    source: 'public/images/_masters/workshop-scene-table.jpg',
    extract: { left: 0, top: 140, width: 680, height: 680 },
    targetW: 800,
    targetH: 800,
  },
  {
    id: 'home-story-arrange',
    source: 'public/images/_masters/workshop-scene-table.jpg',
    extract: { left: 460, top: 90, width: 720, height: 720 },
    targetW: 800,
    targetH: 800,
  },
  {
    id: 'doi-chai-step-1-prepare',
    source: 'public/images/_masters/about-hero-material.jpg',
    extract: { left: 100, top: 24, width: 720, height: 720 },
    targetW: 800,
    targetH: 800,
  },
  {
    id: 'doi-chai-step-3-inspection',
    source: 'public/images/_masters/about-hero-material.jpg',
    extract: { left: 560, top: 24, width: 720, height: 720 },
    targetW: 800,
    targetH: 800,
  },
  {
    id: 'doi-chai-step-5-take-home',
    source: 'public/images/_masters/workshop-card-premium.jpg',
    extract: { left: 0, top: 240, width: 896, height: 896 },
    targetW: 896,
    targetH: 896,
  },
  {
    id: 'products-vase-s',
    source: 'public/images/_masters/doi-chai-hero.jpg',
    extract: { left: 710, top: 28, width: 592, height: 740 },
    targetW: 800,
    targetH: 1000,
  },
  {
    id: 'products-vase-amber',
    source: 'public/images/_masters/home-hero-bottles-bouquet.jpg',
    extract: { left: 860, top: 120, width: 516, height: 645 },
    targetW: 800,
    targetH: 1000,
  },
  {
    id: 'about-craft-studio',
    source: 'public/images/_masters/workshop-scene-table.jpg',
    extract: { left: 260, top: 0, width: 678, height: 848 },
    targetW: 800,
    targetH: 1000,
  },
]

for (const c of CROPS) {
  const outDir = path.resolve('public/images', c.id)
  fs.mkdirSync(outDir, { recursive: true })
  const base = () =>
    sharp(path.resolve(c.source))
      .extract(c.extract)
      .resize({ width: c.targetW, height: c.targetH, fit: 'cover' })

  const webp = await base()
    .webp({ quality: 82 })
    .toFile(path.join(outDir, `${c.id}.webp`))
  const avif = await base()
    .avif({ quality: 58, effort: 5 })
    .toFile(path.join(outDir, `${c.id}.avif`))

  const w640 = Math.min(640, c.targetW)
  const h640 = Math.round((w640 * c.targetH) / c.targetW)
  await sharp(path.resolve(c.source))
    .extract(c.extract)
    .resize({ width: w640, height: h640, fit: 'cover' })
    .webp({ quality: 78 })
    .toFile(path.join(outDir, `${c.id}-640.webp`))

  console.log(
    `[${c.id}] ${webp.width}×${webp.height}  webp ${(webp.size / 1024).toFixed(0)}KB  avif ${(avif.size / 1024).toFixed(0)}KB`,
  )
}
