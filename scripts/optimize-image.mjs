#!/usr/bin/env node
/**
 * Generates responsive AVIF + WebP variants for a static RE:GLASS image.
 *
 *   node scripts/optimize-image.mjs <input-file> <asset-id> [widths=640,960,1280,1920]
 *
 * Output: public/images/<asset-id>/<asset-id>-<width>.{avif,webp} (never upscales).
 * Prints dimensions + sizes so they can be recorded in docs/IMAGE_MANIFEST.md.
 */
import fs from 'node:fs'
import path from 'node:path'

import sharp from 'sharp'

const [input, assetId, widthsArg] = process.argv.slice(2)
if (!input || !assetId || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(assetId)) {
  console.error(
    'Usage: node scripts/optimize-image.mjs <input-file> <asset-id (kebab-case)> [widths]',
  )
  process.exit(1)
}
const widths = (widthsArg ?? '640,960,1280,1920').split(',').map(Number).filter(Boolean)
const outDir = path.resolve('public/images', assetId)
fs.mkdirSync(outDir, { recursive: true })

const meta = await sharp(input).metadata()
console.log(`source ${meta.width}×${meta.height} ${meta.format}`)
for (const w of widths) {
  if (meta.width && w > meta.width) {
    console.log(`skip ${w}px (would upscale)`)
    continue
  }
  const base = path.join(outDir, `${assetId}-${w}`)
  const pipeline = sharp(input).rotate().resize({ width: w, withoutEnlargement: true })
  const avif = await pipeline.clone().avif({ quality: 55, effort: 6 }).toFile(`${base}.avif`)
  const webp = await pipeline.clone().webp({ quality: 78 }).toFile(`${base}.webp`)
  console.log(
    `${w}px → ${avif.width}×${avif.height}  avif ${(avif.size / 1024).toFixed(0)}KB  webp ${(webp.size / 1024).toFixed(0)}KB`,
  )
}
