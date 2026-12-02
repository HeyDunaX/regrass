#!/usr/bin/env node
/**
 * Prepares a RE:GLASS image asset from a master file:
 * - Writes an aspect-ratio-clean canonical `<asset-id>.webp` + `<asset-id>.avif`
 * - Writes responsive width variants (640, 960, 1280, 1920 — never upscaling)
 * - For `og-default`, also writes `og-default-1200.jpg` at exact 1200×630 JPEG.
 *
 * Usage: node scripts/prepare-asset.mjs <input-file> <asset-id> <ratio: 16:9|4:5|3:2|1:1|og>
 */
import fs from 'node:fs'
import path from 'node:path'

import sharp from 'sharp'

const [input, assetId, ratio = '4:5'] = process.argv.slice(2)
if (!input || !assetId || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(assetId)) {
  console.error(
    'Usage: node scripts/prepare-asset.mjs <input-file> <asset-id> <16:9|4:5|3:2|1:1|og>',
  )
  process.exit(1)
}

const mastersDir = path.resolve('public/images/_masters')
fs.mkdirSync(mastersDir, { recursive: true })
const ext = path.extname(input) || '.jpg'
const masterCopy = path.join(mastersDir, `${assetId}${ext}`)
if (path.resolve(input) !== masterCopy) {
  fs.copyFileSync(input, masterCopy)
}

const outDir = path.resolve('public/images', assetId)
fs.mkdirSync(outDir, { recursive: true })

const meta = await sharp(masterCopy).metadata()
const srcW = meta.width ?? 1200
const srcH = meta.height ?? 1200

const ratioMap = {
  '16:9': 16 / 9,
  '4:5': 4 / 5,
  '3:2': 3 / 2,
  '1:1': 1,
  og: 1200 / 630,
}
const targetRatio = ratioMap[ratio] ?? srcW / srcH

let cropW = srcW
let cropH = srcH
if (srcW / srcH > targetRatio) {
  cropW = Math.round(srcH * targetRatio)
} else {
  cropH = Math.round(srcW / targetRatio)
}

const basePipeline = () =>
  sharp(masterCopy)
    .rotate()
    .resize({ width: cropW, height: cropH, fit: 'cover', position: 'centre' })

// Canonical full-resolution WebP + AVIF
const canonWebp = await basePipeline()
  .webp({ quality: 80 })
  .toFile(path.join(outDir, `${assetId}.webp`))
const canonAvif = await basePipeline()
  .avif({ quality: 55, effort: 5 })
  .toFile(path.join(outDir, `${assetId}.avif`))

console.log(
  `[${assetId}] source ${srcW}×${srcH} → canonical ${canonWebp.width}×${canonWebp.height}  webp ${(canonWebp.size / 1024).toFixed(0)}KB  avif ${(canonAvif.size / 1024).toFixed(0)}KB`,
)

// Responsive variants (no upscaling)
for (const w of [640, 960, 1280, 1920]) {
  if (w > cropW) continue
  const h = Math.round(w / targetRatio)
  const p = sharp(masterCopy)
    .rotate()
    .resize({ width: w, height: h, fit: 'cover', position: 'centre' })
  await p
    .clone()
    .webp({ quality: 78 })
    .toFile(path.join(outDir, `${assetId}-${w}.webp`))
  await p
    .clone()
    .avif({ quality: 55, effort: 5 })
    .toFile(path.join(outDir, `${assetId}-${w}.avif`))
}

if (ratio === 'og') {
  const og = await sharp(masterCopy)
    .rotate()
    .resize({ width: 1200, height: 630, fit: 'cover', position: 'centre' })
    .jpeg({ quality: 85, mozjpeg: true })
    .toFile(path.join(outDir, `${assetId}-1200.jpg`))
  console.log(`[${assetId}] OG JPEG 1200×630 → ${(og.size / 1024).toFixed(0)}KB`)
}
